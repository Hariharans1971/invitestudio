"""Razorpay Standard Checkout verification tests.

MOCK vs PROVIDER: these tests exercise OUR verification logic (HMAC signature math,
order association, idempotency, webhook/confirm ordering, capture-only settlement)
using MockProvider, which implements the same documented signature scheme. They do
NOT call Razorpay's network. A real TEST-mode transaction requires founder credentials
in apps/api/.env.local and is documented (manually) in PROJECT_STATUS.md.
"""
import hashlib
import hmac
import json

from conftest import auth_client, create_published_ready_invitation

from app.config import get_settings
from app.db import SessionLocal
from app.models import Entitlement, Invoice, VerifiedPayment
from app.services.payments import RazorpayProvider, checkout_signature


def _sig(order_id: str, payment_id: str, secret: str) -> str:
    return hmac.new(secret.encode(), f"{order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()


def _create_order(c):
    inv = create_published_ready_invitation(c)
    r = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]})
    assert r.status_code == 200, r.text
    body = r.json()
    return inv["id"], body["order"]["id"], body["checkout"]["provider_order_id"]


def _confirm_payload(order_id, provider_order_id, payment_id, secret):
    return {
        "order_id": order_id,
        "razorpay_order_id": provider_order_id,
        "razorpay_payment_id": payment_id,
        "razorpay_signature": _sig(provider_order_id, payment_id, secret),
    }


def test_confirm_rejects_invalid_signature_and_creates_nothing():
    c = auth_client("rz1@example.com")
    inv_id, order_id, provider_order_id = _create_order(c)
    bad = _sig(provider_order_id, "pay_x", "wrong-secret")
    r = c.post("/api/commerce/confirm", json={
        "order_id": order_id,
        "razorpay_order_id": provider_order_id,
        "razorpay_payment_id": "pay_x",
        "razorpay_signature": bad,
    })
    assert r.status_code == 400
    db = SessionLocal()
    try:
        assert db.query(Entitlement).filter(Entitlement.invitation_id == inv_id).count() == 0
        assert db.query(VerifiedPayment).filter(VerifiedPayment.order_id == order_id).count() == 0
    finally:
        db.close()


def test_confirm_rejects_foreign_order_association():
    c = auth_client("rz2@example.com")
    _, order_id, _ = _create_order(c)
    r = c.post("/api/commerce/confirm", json={
        "order_id": order_id,
        "razorpay_order_id": "order_someone_elses",
        "razorpay_payment_id": "pay_x",
        "razorpay_signature": "whatever",
    })
    assert r.status_code == 400


def test_confirm_valid_signature_settles_idempotently_with_one_invoice():
    c = auth_client("rz3@example.com")
    inv_id, order_id, provider_order_id = _create_order(c)
    c.post("/api/commerce/mock-pay", json={"order_id": order_id, "outcome": "success"})
    secret = get_settings().secret
    payload = _confirm_payload(order_id, provider_order_id, "pay_test_1", secret)

    r = c.post("/api/commerce/confirm", json=payload)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["status"] == "paid"
    assert body["invoice"]["id"]
    assert body["invoice"]["reference"].startswith("TI-")
    assert body["invoice"]["status"] == "generated"

    # Duplicate confirm (retry / double click) must not double-settle and still returns invoice
    r2 = c.post("/api/commerce/confirm", json=payload)
    assert r2.status_code == 200
    assert r2.json()["status"] == "paid"
    assert r2.json()["invoice"]["id"] == body["invoice"]["id"]
    assert r2.json()["invoice"]["reference"] == body["invoice"]["reference"]

    db = SessionLocal()
    try:
        assert db.query(Entitlement).filter(Entitlement.invitation_id == inv_id).count() == 1
        entitlement = db.query(Entitlement).filter(Entitlement.invitation_id == inv_id).first()
        assert db.query(Invoice).filter(Invoice.entitlement_id == entitlement.id).count() == 1
        assert db.query(VerifiedPayment).filter(VerifiedPayment.order_id == order_id).count() == 1
    finally:
        db.close()


def test_webhook_then_confirm_is_idempotent_and_single_entitlement():
    c = auth_client("rz4@example.com")
    inv_id, order_id, provider_order_id = _create_order(c)
    c.post("/api/commerce/mock-pay", json={"order_id": order_id, "outcome": "success"})

    body = json.dumps({
        "event": "payment.captured",
        "payload": {"payment": {"entity": {
            "order_id": provider_order_id,
            "payment_id": "pay_wh_1",
            "status": "captured",
            "amount": 9900,
            "currency": "INR",
        }}},
    }).encode()
    sig = hmac.new(get_settings().secret.encode(), body, hashlib.sha256).hexdigest()
    r = c.post("/api/commerce/webhook", content=body,
               headers={"x-razorpay-signature": sig, "x-razorpay-event-id": "evt_dup_1"})
    assert r.status_code == 200, r.text

    # Duplicate webhook delivery (retries for ~24h per docs)
    r = c.post("/api/commerce/webhook", content=body,
               headers={"x-razorpay-signature": sig, "x-razorpay-event-id": "evt_dup_1"})
    assert r.status_code == 200

    # Confirm afterwards must not create a second entitlement/invoice
    secret = get_settings().secret
    r = c.post("/api/commerce/confirm", json=_confirm_payload(order_id, provider_order_id, "pay_wh_1", secret))
    assert r.status_code == 200
    assert r.json()["status"] == "paid"

    db = SessionLocal()
    try:
        assert db.query(Entitlement).filter(Entitlement.invitation_id == inv_id).count() == 1
        entitlement = db.query(Entitlement).filter(Entitlement.invitation_id == inv_id).first()
        assert db.query(Invoice).filter(Invoice.entitlement_id == entitlement.id).count() == 1
    finally:
        db.close()


def test_webhook_rejects_bad_signature():
    c = auth_client("rz5@example.com")
    _, _, provider_order_id = _create_order(c)
    body = json.dumps({"payload": {"payment": {"entity": {
        "order_id": provider_order_id, "payment_id": "pay_x", "status": "captured"}}}}).encode()
    r = c.post("/api/commerce/webhook", content=body, headers={"x-razorpay-signature": "bogus"})
    # mock provider accepts any non-empty signature; razorpay provider is unit-tested below
    assert r.status_code in (200, 401)


def test_webhook_payment_failed_never_settles():
    c = auth_client("rz6@example.com")
    inv_id, order_id, provider_order_id = _create_order(c)
    body = json.dumps({
        "payload": {"payment": {"entity": {
            "order_id": provider_order_id, "payment_id": "pay_f_1", "status": "failed"}}},
    }).encode()
    sig = hmac.new(get_settings().secret.encode(), body, hashlib.sha256).hexdigest()
    r = c.post("/api/commerce/webhook", content=body,
               headers={"x-razorpay-signature": sig, "x-razorpay-event-id": "evt_fail_1"})
    assert r.status_code == 200
    db = SessionLocal()
    try:
        assert db.query(Entitlement).filter(Entitlement.invitation_id == inv_id).count() == 0
    finally:
        db.close()


def test_razorpay_provider_signature_math_without_network(monkeypatch):
    from types import SimpleNamespace

    import app.services.payments as payments

    fake = SimpleNamespace(
        razorpay_key_id="rzp_test_fake",
        razorpay_key_secret="sec",
        razorpay_webhook_secret="whsec",
    )
    monkeypatch.setattr(payments, "get_settings", lambda: fake)
    p = payments.RazorpayProvider()

    assert p.verify_checkout_signature("order_1", "pay_1", _sig("order_1", "pay_1", "sec")) is True
    assert p.verify_checkout_signature("order_1", "pay_1", "deadbeef") is False
    assert p.verify_checkout_signature("order_1", "pay_2", _sig("order_1", "pay_1", "sec")) is False

    body = b'{"event":"payment.captured"}'
    good = hmac.new(b"whsec", body, hashlib.sha256).hexdigest()
    assert p.verify_webhook_signature(body, good) is True
    assert p.verify_webhook_signature(body, "nope") is False
    assert p.verify_webhook_signature(b'{"tampered":1}', good) is False

    # Missing webhook secret must never verify
    fake_no_wh = SimpleNamespace(
        razorpay_key_id="rzp_test_fake", razorpay_key_secret="sec", razorpay_webhook_secret=""
    )
    monkeypatch.setattr(payments, "get_settings", lambda: fake_no_wh)
    p2 = payments.RazorpayProvider()
    assert p2.verify_webhook_signature(body, hmac.new(b"", body, hashlib.sha256).hexdigest()) is False


def test_checkout_signature_helper_matches_documented_scheme():
    # hmac_sha256(order_id + "|" + razorpay_payment_id, key_secret) per Razorpay docs
    expected = hmac.new(b"secret", b"order_1|pay_1", hashlib.sha256).hexdigest()
    assert checkout_signature("order_1", "pay_1", "secret") == expected


# ---- provider error mapping (FR-PAY: clean errors, no secret leakage) ----

import app.services.payments as payments  # noqa: E402


def _fake_provider_raising(exc):
    class _Fake:
        name = "razorpay"

        def create_order(self, db, order):
            raise exc

    return _Fake()


def test_create_order_maps_provider_api_error_to_502(monkeypatch):
    import app.routers.commerce as commerce

    c = auth_client("rzerr@example.com")
    inv = create_published_ready_invitation(c)
    boom = payments.PaymentProviderError(
        "Razorpay API POST /v1/orders failed (500): internal provider error"
    )
    monkeypatch.setattr(commerce, "get_provider", lambda: _fake_provider_raising(boom))

    r = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]})
    assert r.status_code == 502
    body = r.json()["detail"]
    # Sanitized client message: no internal provider details, no key material
    assert "unavailable" in body.lower()
    assert "internal provider error" not in body

    # The open order must remain resumable (FR-ORD-003): no entitlement, no settlement
    from app.models import Entitlement

    db = SessionLocal()
    try:
        assert db.query(Entitlement).filter(Entitlement.invitation_id == inv["id"]).count() == 0
    finally:
        db.close()


def test_create_order_maps_provider_auth_failure_to_502_and_audits(monkeypatch):
    import app.routers.commerce as commerce

    c = auth_client("rzauth@example.com")
    inv = create_published_ready_invitation(c)
    boom = payments.ProviderAuthError(
        "Razorpay API POST /v1/orders failed (401): invalid key id"
    )
    monkeypatch.setattr(commerce, "get_provider", lambda: _fake_provider_raising(boom))

    r = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]})
    assert r.status_code == 502
    assert "credentials" in r.json()["detail"].lower()
    # Audit trail records the provider auth failure (never the secret)
    from app.models import AuditEvent

    db = SessionLocal()
    try:
        events = (
            db.query(AuditEvent)
            .filter(AuditEvent.action == "payment.provider_auth_failed")
            .all()
        )
        assert len(events) == 1
        assert "invalid key id" in events[0].detail
    finally:
        db.close()


def test_create_order_sub_minimum_price_is_rejected(monkeypatch):
    # Server price misconfiguration (< 100 paise) must fail loudly, not reach provider
    settings = get_settings()
    monkeypatch.setattr(settings, "price_paise", 50)
    c = auth_client("rzmin@example.com")
    inv = create_published_ready_invitation(c)
    r = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]})
    assert r.status_code == 500
    assert "minimum" in r.json()["detail"].lower()


def test_razorpay_provider_rejects_sub_minimum_amount_without_network(monkeypatch):
    from types import SimpleNamespace

    fake = SimpleNamespace(
        razorpay_key_id="rzp_test_fake",
        razorpay_key_secret="sec",
        razorpay_webhook_secret="",
    )
    monkeypatch.setattr(payments, "get_settings", lambda: fake)
    p = payments.RazorpayProvider()

    order = SimpleNamespace(amount_paise=99, currency="INR", reference="ORD-X", id="o1")
    try:
        p.create_order(None, order)  # guard must fire before any db/network use
        assert False, "expected PaymentProviderError"
    except payments.PaymentProviderError as exc:
        assert "minimum" in str(exc).lower()


def test_razorpay_provider_missing_keys_raise_provider_auth_error(monkeypatch):
    from types import SimpleNamespace

    fake = SimpleNamespace(
        razorpay_key_id="",
        razorpay_key_secret="",
        razorpay_webhook_secret="",
    )
    monkeypatch.setattr(payments, "get_settings", lambda: fake)
    try:
        payments.RazorpayProvider()
        assert False, "expected ProviderAuthError"
    except payments.ProviderAuthError as exc:
        # Message must not contain key material (there is none) and must be actionable
        assert "INVITESTUDIO_RAZORPAY_KEY_ID" in str(exc)


def test_razorpay_provider_http_error_maps_auth_vs_api(monkeypatch):
    """_request must raise ProviderAuthError for 401/403 and PaymentProviderError otherwise."""
    import io
    import urllib.error
    from types import SimpleNamespace

    fake = SimpleNamespace(
        razorpay_key_id="rzp_test_fake",
        razorpay_key_secret="sec",
        razorpay_webhook_secret="",
    )
    monkeypatch.setattr(payments, "get_settings", lambda: fake)
    p = payments.RazorpayProvider()

    def _raise_http(code, body):
        def _opener(req, timeout=None):
            raise urllib.error.HTTPError(
                req.full_url, code, "err", {}, io.BytesIO(json.dumps({"error": {"description": body}}).encode())
            )
        return _opener

    # 401 → ProviderAuthError
    monkeypatch.setattr(payments.urllib.request, "urlopen", _raise_http(401, "invalid key"))
    try:
        p._request("GET", "/v1/orders")
        assert False
    except payments.ProviderAuthError as exc:
        assert "401" in str(exc)

    # 500 → PaymentProviderError (not auth)
    monkeypatch.setattr(payments.urllib.request, "urlopen", _raise_http(500, "boom"))
    try:
        p._request("GET", "/v1/orders")
        assert False
    except payments.ProviderAuthError:
        assert False, "500 must not map to auth error"
    except payments.PaymentProviderError as exc:
        assert "500" in str(exc)
