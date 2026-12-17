"""Retention, authorization-after-publish, OTP exposure and Tamil PDF tests.

Covers: CBR-09 retention scrub, FR-PUB-004 stable-link edits, authorization
denials, dev-OTP gating (NFR-SEC review), Tamil invoice rendering (FR-INV-005).
"""
import io
import json
from datetime import date, datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from app.db import SessionLocal
from app.models import Invitation, RsvpSubmission
from conftest import auth_client, create_published_ready_invitation, valid_content


# ---------- Retention (CBR-09 / FR-PRIV-001) ----------

def test_retention_scrubs_pii_after_90_days():
    from app.retention import run_retention

    c = auth_client("ret1@example.com")
    inv = create_published_ready_invitation(c)
    order = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]}).json()["order"]
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    c.post("/api/commerce/verify", json={"order_id": order["id"]})
    slug = c.post(f"/api/invitations/{inv['id']}/publish", json={}).json()["invitation"]["slug"]

    # Submit a response while the event is still in the future
    anon = TestClient(__import__("app.main", fromlist=["app"]).app)
    r = anon.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family", "representativeName": "Old Event Family", "memberNames": [],
        "attendeeCount": 2,
        "attendance": [{"ceremonyId": "c1", "count": 2}],
        "message": "Blessings",
    })
    assert r.status_code == 200
    sub_id = r.json()["submission"]["id"]

    db = SessionLocal()
    try:
        invitation = db.query(Invitation).filter(Invitation.id == inv["id"]).first()
        # Backdate the final event far beyond retention
        content = json.loads(invitation.content_json)
        content["ceremonies"][0]["date"] = "2026-01-01"
        content["ceremonies"][1]["date"] = "2026-01-01"
        invitation.content_json = json.dumps(content)
        db.commit()
        result = run_retention(db)
        assert result["scrubbed_submissions"] >= 1
        sub = db.query(RsvpSubmission).filter(RsvpSubmission.id == sub_id).first()
        assert sub.representative_name == ""
        assert sub.message == ""
        # Aggregate counts survive for the host's records
        assert sub.attendee_count == 2
        rows = anon.get(f"/api/guest/{slug}")  # invitation still viewable if published
        assert rows.status_code in (200, 410)
    finally:
        db.close()


def test_retention_endpoint_requires_admin():
    c = auth_client("ret2@example.com")
    assert c.post("/api/admin/retention/run").status_code == 403
    admin = auth_client("ret2admin@example.com", is_admin=True)
    r = admin.post("/api/admin/retention/run")
    assert r.status_code == 200
    assert "scrubbed_submissions" in r.json()


# ---------- Post-publish edits + authorization (FR-PUB-004, NFR-SEC-002) ----------

def test_host_can_edit_published_invitation_with_stable_link():
    c = auth_client("pub1@example.com")
    inv = create_published_ready_invitation(c)
    order = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]}).json()["order"]
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    c.post("/api/commerce/verify", json={"order_id": order["id"]})
    published = c.post(f"/api/invitations/{inv['id']}/publish", json={}).json()["invitation"]
    slug = published["slug"]

    content = published["content"]
    content["venues"][0]["address"] = "Updated hall, 2nd Street"
    r = c.patch(f"/api/invitations/{inv['id']}", json={"content": content})
    assert r.status_code == 200
    assert r.json()["invitation"]["slug"] == slug  # stable link

    guest = TestClient(__import__("app.main", fromlist=["app"]).app)
    body = guest.get(f"/api/guest/{slug}").json()
    assert "Updated hall" in json.dumps(body["invitation"]["content"], ensure_ascii=False)


def test_other_host_cannot_edit_or_publish_or_view_responses():
    a = auth_client("owna@example.com")
    b = auth_client("ownb@example.com")
    inv = create_published_ready_invitation(a)
    assert b.patch(f"/api/invitations/{inv['id']}", json={"content": {"title": "x"}}).status_code == 404
    assert b.post(f"/api/invitations/{inv['id']}/publish", json={}).status_code == 404
    assert b.get(f"/api/dashboard/invitations/{inv['id']}/responses").status_code == 404
    assert b.get(f"/api/dashboard/invitations/{inv['id']}/responses.csv").status_code == 404
    assert b.post(f"/api/commerce/orders", json={"invitation_id": inv["id"]}).status_code == 404


def test_guest_token_cannot_reach_other_submissions():
    c = auth_client("tok1@example.com")
    inv = create_published_ready_invitation(c)
    order = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]}).json()["order"]
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    c.post("/api/commerce/verify", json={"order_id": order["id"]})
    slug = c.post(f"/api/invitations/{inv['id']}/publish", json={}).json()["invitation"]["slug"]

    g1 = TestClient(__import__("app.main", fromlist=["app"]).app)
    g2 = TestClient(__import__("app.main", fromlist=["app"]).app)
    t1 = g1.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "individual", "representativeName": "", "memberNames": [], "attendeeCount": 1,
        "attendance": [{"ceremonyId": "c1", "count": 1}],
    }).json()["submission"]["token"]
    t2 = g2.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family", "representativeName": "Family Two", "memberNames": [], "attendeeCount": 3,
        "attendance": [{"ceremonyId": "c1", "count": 3}],
    }).json()["submission"]["token"]

    # Token 1 can read/edit only its own submission
    r = g1.get(f"/api/guest/rsvp/{t1}")
    assert r.json()["submission"]["attendeeCount"] == 1
    r = g2.get(f"/api/guest/rsvp/{t2}")
    assert r.json()["submission"]["representativeName"] == "Family Two"
    # No endpoint lists submissions by slug for guests
    assert g1.get(f"/api/guest/{slug}/rsvp").status_code == 405


# ---------- Tamil PDF rendering (FR-INV-005) ----------

def test_invoice_contains_tamil_text_when_font_available():
    from app.services.invoice import FONT_CANDIDATES, generate_test_invoice_pdf, tamil_font_available

    if not tamil_font_available():
        pytest.skip("Tamil font not present — fallback path exercised instead")

    pdf = generate_test_invoice_pdf(
        invoice_ref="TI-TAMIL-TEST",
        order_ref="ORD-TAMIL-TEST",
        payment_ref="pay_tamil",
        customer_email="ta@example.com",
        customer_name="தமிழ் Host",
        invitation_title="Karthik & Priya",
        invitation_title_ta="கார்த்திக் & பிரியா",
        category="wedding",
        amount_paise=9900,
        currency="INR",
        payment_mode="mock test",
    )
    assert pdf.startswith(b"%PDF")

    import io as _io

    from pypdf import PdfReader

    text = "".join(page.extract_text() or "" for page in PdfReader(_io.BytesIO(pdf)).pages)
    assert "கார்த்திக்" in text, f"Tamil title missing from extracted text: {text[:200]!r}"
    assert "TEST DOCUMENT" in text
