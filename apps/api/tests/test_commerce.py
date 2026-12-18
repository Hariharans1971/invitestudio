"""Payment tests: success, failure, pending, duplicate webhooks, idempotency,
paid-unpublished recovery (FR-PAY/FR-ORD/FR-PMV, AS-16..AS-23)."""
from conftest import auth_client, create_published_ready_invitation


def _checkout(c, inv_id):
    r = c.post("/api/commerce/orders", json={"invitation_id": inv_id})
    assert r.status_code == 200, r.text
    order = r.json()["order"]
    return order


def test_successful_purchase_creates_one_entitlement_and_invoice():
    c = auth_client("pay1@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    assert order["amountPaise"] == 9900  # server-determined snapshot (FR-PAY-001)
    assert order["currency"] == "INR"

    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    r = c.post("/api/commerce/verify", json={"order_id": order["id"]})
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "paid"
    assert body["invoice"]["status"] == "generated"

    # Publishing now succeeds (gate satisfied)
    r = c.post(f"/api/invitations/{inv['id']}/publish", json={})
    assert r.status_code == 200, r.text
    assert r.json()["invitation"]["status"] == "published"
    assert r.json()["invitation"]["slug"]


def test_failed_payment_does_not_create_entitlement():
    c = auth_client("pay2@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "failure"})
    r = c.post("/api/commerce/verify", json={"order_id": order["id"]})
    assert r.json()["status"] == "open"
    # Publish still blocked
    assert c.post(f"/api/invitations/{inv['id']}/publish", json={}).status_code == 402


def test_pending_payment_stays_open_then_settles():
    c = auth_client("pay3@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "pending"})
    r = c.post("/api/commerce/verify", json={"order_id": order["id"]})
    assert r.json()["status"] == "open"
    # Provider later captures
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    r = c.post("/api/commerce/verify", json={"order_id": order["id"]})
    assert r.json()["status"] == "paid"


def test_duplicate_webhook_is_idempotent():
    """AS-18: repeated verification/settlement produces one entitlement + one invoice."""
    c = auth_client("pay4@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    r1 = c.post("/api/commerce/verify", json={"order_id": order["id"]})
    r2 = c.post("/api/commerce/verify", json={"order_id": order["id"]})
    r3 = c.post("/api/commerce/verify", json={"order_id": order["id"]})
    for r in (r1, r2, r3):
        assert r.status_code == 200
        assert r.json()["status"] == "paid"
    # Order list shows exactly one paid order and one invoice
    orders = c.get("/api/dashboard/orders").json()["orders"]
    paid = [o for o in orders if o["status"] == "paid"]
    assert len(paid) == 1
    assert paid[0]["invoice"] is not None


def test_checkout_blocked_when_already_entitled():
    c = auth_client("pay5@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    c.post("/api/commerce/verify", json={"order_id": order["id"]})
    r = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]})
    assert r.status_code == 409


def test_paid_unpublished_recovery_needs_no_second_payment():
    """AS-20 / FR-PAY-006 / F-12: payment verified, publish fails (health error introduced),
    recovery completes without a new order."""
    c = auth_client("pay6@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    c.post("/api/commerce/verify", json={"order_id": order["id"]})

    # Simulate publish failure: introduce a blocking error after payment
    bad = dict(inv["content"])
    bad["venues"] = []
    bad["ceremonies"] = [{**cer, "venueId": None} for cer in bad["ceremonies"]]
    c.patch(f"/api/invitations/{inv['id']}", json={"content": bad})
    r = c.post(f"/api/invitations/{inv['id']}/publish", json={})
    assert r.status_code == 422  # blocked by health check

    # Host fixes the content and finishes publishing — no new order/charge
    c.patch(f"/api/invitations/{inv['id']}", json={"content": inv["content"]})
    r = c.post(f"/api/invitations/{inv['id']}/publish", json={})
    assert r.status_code == 200, r.text
    orders = c.get("/api/dashboard/orders").json()["orders"]
    assert len([o for o in orders if o["status"] == "paid"]) == 1


def test_amount_mismatch_rejected():
    """AS-23: verification with wrong amount never settles."""
    c = auth_client("pay7@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})

    from app.db import SessionLocal
    from app.models import Order
    from app.routers.commerce import _settle
    from app.services.payments import get_mock_provider

    db = SessionLocal()
    try:
        o = db.query(Order).filter(Order.id == order["id"]).first()
        try:
            _settle(db, o, provider_payment_id="pay_x", provider_event_id="evt_x",
                    amount_paise=100, currency="INR")
            raise AssertionError("should have rejected")
        except Exception as exc:
            assert "amount" in str(exc).lower() or exc.__class__.__name__ == "HTTPException"
    finally:
        db.close()


def test_invoice_marks_test_document():
    c = auth_client("pay8@example.com")
    inv = create_published_ready_invitation(c)
    order = _checkout(c, inv["id"])
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    verify_res = c.post("/api/commerce/verify", json={"order_id": order["id"]}).json()
    inv_id = verify_res["invoice"]["id"]

    from app.db import SessionLocal
    from app.models import Invoice

    db = SessionLocal()
    try:
        invoice = db.query(Invoice).filter(Invoice.id == inv_id).first()
        assert invoice is not None
        assert invoice.storage_key == f"{invoice.reference}-v{invoice.version}.pdf"
        from app.services.storage import invoice_path

        pdf = invoice_path(invoice.storage_key).read_bytes()
        assert pdf.startswith(b"%PDF")
        import io

        from pypdf import PdfReader

        text = "".join(page.extract_text() or "" for page in PdfReader(io.BytesIO(pdf)).pages)
        assert "TEST DOCUMENT" in text
        assert "NOT A TAX INVOICE" in text
        assert invoice.reference in text
        assert "99.00" in text
    finally:
        db.close()

    # Dashboard invitation details returns invoice id + reference for recovery
    details = c.get(f"/api/dashboard/invitations/{inv['id']}").json()
    assert details["invoices"][0]["id"] == inv_id
    assert details["invoices"][0]["reference"] == verify_res["invoice"]["reference"]

    # Ephemeral storage loss (e.g. serverless /tmp cold start) re-materializes the PDF on download
    from app.services.storage import invoice_path as _inv_path
    _inv_path(f"{verify_res['invoice']['reference']}-v1.pdf").unlink(missing_ok=True)
    dl = c.get(f"/api/invoices/{inv_id}/download")
    assert dl.status_code == 200
    assert dl.content.startswith(b"%PDF")
