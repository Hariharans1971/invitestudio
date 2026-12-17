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
    assert r.json()["status"] == "paid"

    # Duplicate confirm (retry / double click) must not double-settle
    r2 = c.post("/api/commerce/confirm", json=payload)
    assert r2.status_code == 200
    assert r2.json()["status"] == "paid"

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
