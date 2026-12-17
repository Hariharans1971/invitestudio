"""Family RSVP tests: submission, headcounts, token editing, duplicates, deadlines,
privacy (FR-RSVP-001..016, AS-09..AS-12)."""
import json
from datetime import datetime, timedelta, timezone

from conftest import auth_client, create_published_ready_invitation

from app.db import SessionLocal
from app.models import Invitation


def _publish(c, inv):
    order = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]}).json()["order"]
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    c.post("/api/commerce/verify", json={"order_id": order["id"]})
    r = c.post(f"/api/invitations/{inv['id']}/publish", json={})
    assert r.status_code == 200, r.text
    return r.json()["invitation"]["slug"]


def test_guest_rsvp_without_account_and_family_headcount():
    """AS-09: 4-member family, attendance 4/3/2 across three ceremonies."""
    c = auth_client("rsvp1@example.com")
    inv = create_published_ready_invitation(c)
    # extend to 3 ceremonies for the worked example
    content = inv["content"]
    content["ceremonies"].append({
        "id": "c3", "name": {"en": "Grihapravesam", "ta": ""}, "date": "2027-01-17",
        "startTime": "10:00", "endTime": "12:00", "endsNextDay": False, "venueId": "v1",
    })
    c.patch(f"/api/invitations/{inv['id']}", json={"content": content})
    slug = _publish(c, {"id": inv["id"], "content": content})

    guest = auth_client.__wrapped__ if False else None  # guests need no client auth
    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)  # fully anonymous guest
    r = g.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family",
        "representativeName": "Lakshmi Subramanian",
        "memberNames": [],
        "attendeeCount": 4,
        "attendance": [
            {"ceremonyId": "c1", "count": 4},
            {"ceremonyId": "c2", "count": 3},
            {"ceremonyId": "c3", "count": 2},
        ],
    })
    assert r.status_code == 200, r.text
    token = r.json()["submission"]["token"]
    assert token

    # Host dashboard: 1 submission, headcounts 4/3/2, NO pending count
    r = c.get(f"/api/dashboard/invitations/{inv['id']}/responses")
    body = r.json()
    assert body["submissionCount"] == 1
    assert body["totalAttendees"] == 4
    assert body["perCeremony"] == {"c1": 4, "c2": 3, "c3": 2}
    assert "pending" not in json.dumps(body).lower()

    # CSV export works
    r = c.get(f"/api/dashboard/invitations/{inv['id']}/responses.csv")
    assert r.status_code == 200
    assert "Lakshmi Subramanian" in r.text


def test_rsvp_edit_via_token_only_affects_own_submission():
    c = auth_client("rsvp2@example.com")
    inv = create_published_ready_invitation(c)
    slug = _publish(c, inv)
    from fastapi.testclient import TestClient
    from app.main import app

    g1, g2 = TestClient(app), TestClient(app)
    sub1 = g1.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "individual", "representativeName": "", "memberNames": [], "attendeeCount": 1,
        "attendance": [{"ceremonyId": "c1", "count": 1}],
    }).json()["submission"]
    sub2 = g2.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family", "representativeName": "Other Family", "memberNames": [], "attendeeCount": 2,
        "attendance": [{"ceremonyId": "c1", "count": 2}],
    }).json()["submission"]

    # Guest 1 edits their own response
    r = g1.put(f"/api/guest/rsvp/{sub1['token']}", json={
        "mode": "individual", "representativeName": "", "memberNames": [], "attendeeCount": 1,
        "attendance": [{"ceremonyId": "c1", "count": 1}, {"ceremonyId": "c2", "count": 1}],
    })
    assert r.status_code == 200
    # Guest 2's submission untouched
    r = g2.get(f"/api/guest/rsvp/{sub2['token']}")
    assert r.json()["submission"]["representativeName"] == "Other Family"
    # Guest 1's own response reflects the edit; no endpoint enumerates other submissions
    r = g1.get(f"/api/guest/rsvp/{sub1['token']}")
    assert r.json()["submission"]["attendeeCount"] == 1
    assert len(r.json()["submission"]["attendance"]) == 2


def test_invalid_token_rejected():
    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)
    assert g.get("/api/guest/rsvp/does-not-exist").status_code == 404


def test_family_size_limit():
    c = auth_client("rsvp3@example.com")
    inv = create_published_ready_invitation(c)
    slug = _publish(c, inv)
    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)
    r = g.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family", "representativeName": "Huge Family", "memberNames": [], "attendeeCount": 13,
        "attendance": [{"ceremonyId": "c1", "count": 13}],
    })
    assert r.status_code == 422


def test_duplicate_ceremony_rows_rejected():
    c = auth_client("rsvp4@example.com")
    inv = create_published_ready_invitation(c)
    slug = _publish(c, inv)
    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)
    r = g.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "individual", "representativeName": "", "memberNames": [], "attendeeCount": 1,
        "attendance": [{"ceremonyId": "c1", "count": 1}, {"ceremonyId": "c1", "count": 1}],
    })
    assert r.status_code == 422


def test_rsvp_closed_after_deadline():
    c = auth_client("rsvp5@example.com")
    inv = create_published_ready_invitation(c)
    # set deadline in the past via host edit
    content = inv["content"]
    c.patch(f"/api/invitations/{inv['id']}", json={"content": content})
    slug = _publish(c, inv)

    db = SessionLocal()
    try:
        invitation = db.query(Invitation).filter(Invitation.slug == slug).first()
        invitation.rsvp_deadline = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()
        db.commit()
    finally:
        db.close()

    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)
    r = g.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "individual", "representativeName": "", "memberNames": [], "attendeeCount": 1,
        "attendance": [{"ceremonyId": "c1", "count": 1}],
    })
    assert r.status_code == 410


def test_password_protected_invitation():
    c = auth_client("rsvp6@example.com")
    inv = create_published_ready_invitation(c)
    order = c.post("/api/commerce/orders", json={"invitation_id": inv["id"]}).json()["order"]
    c.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    c.post("/api/commerce/verify", json={"order_id": order["id"]})
    r = c.post(f"/api/invitations/{inv['id']}/publish", json={"password": "kolam2027!"})
    assert r.status_code == 200
    slug = r.json()["invitation"]["slug"]

    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)
    assert g.get(f"/api/guest/{slug}").status_code == 401
    assert g.get(f"/api/guest/{slug}", params={"password": "wrong"}).status_code == 401
    assert g.get(f"/api/guest/{slug}", params={"password": "kolam2027!"}).status_code == 200


def test_unpublished_invitation_returns_gone():
    c = auth_client("rsvp7@example.com")
    inv = create_published_ready_invitation(c)
    slug = _publish(c, inv)
    c.post(f"/api/invitations/{inv['id']}/unpublish")
    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)
    assert g.get(f"/api/guest/{slug}").status_code == 410


def test_og_image_and_guest_wishes_non_pii():
    c = auth_client("rsvp8@example.com")
    inv = create_published_ready_invitation(c)
    slug = _publish(c, inv)

    from fastapi.testclient import TestClient
    from app.main import app

    g = TestClient(app)
    og = g.get(f"/api/guest/{slug}/og.png")
    assert og.status_code == 200
    assert og.headers["content-type"] == "image/png"
    assert og.content[:4] == b"\x89PNG"

    g.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family",
        "representativeName": "Sundaram Family",
        "memberNames": ["Sundaram", "Meenakshi"],
        "attendeeCount": 2,
        "attendance": [{"ceremonyId": "c1", "count": 2}],
        "message": "Wishing you both lifelong happiness!",
    })
    wishes = g.get(f"/api/guest/{slug}/wishes")
    assert wishes.status_code == 200
    items = wishes.json()["wishes"]
    assert len(items) == 1
    assert items[0]["name"] == "Sundaram Family"
    assert items[0]["message"] == "Wishing you both lifelong happiness!"
    assert "token" not in items[0]
    assert "attendeeCount" not in items[0]


def test_rsvp_logistics_and_host_checklist():
    host = auth_client("rsvp9@example.com")
    other = auth_client("rsvp_other@example.com")
    inv = create_published_ready_invitation(host)
    slug = _publish(host, inv)

    from fastapi.testclient import TestClient
    from app.main import app

    guest = TestClient(app)
    res = guest.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family",
        "representativeName": "Kalyani Family",
        "memberNames": ["Kalyani", "Prakash"],
        "attendeeCount": 3,
        "attendance": [{"ceremonyId": "c1", "count": 3}],
        "message": "Excited to join!",
        "mealPreference": "vegetarian",
        "accommodationNeeded": True,
        "transportNeeded": False,
        "logisticsNotes": "Arriving Friday night",
    })
    assert res.status_code == 200
    sub = res.json()["submission"]
    assert sub["mealPreference"] == "vegetarian"
    assert sub["accommodationNeeded"] is True
    assert sub["transportNeeded"] is False
    assert sub["logisticsNotes"] == "Arriving Friday night"

    # Dashboard responses aggregate catering & stay/transport counts + CSV columns
    dash = host.get(f"/api/dashboard/invitations/{inv['id']}/responses").json()
    assert dash["mealSummary"]["vegetarian"] == 3
    assert dash["accommodationCount"] == 3
    assert dash["transportCount"] == 0
    assert dash["submissions"][0]["mealPreference"] == "vegetarian"

    csv_res = host.get(f"/api/dashboard/invitations/{inv['id']}/responses.csv")
    assert csv_res.status_code == 200
    assert "Meal preference" in csv_res.text
    assert "vegetarian" in csv_res.text

    # Host event checklist CRUD + tenant isolation
    created = host.post(f"/api/dashboard/invitations/{inv['id']}/tasks", json={"title": "Book nadhaswaram", "category": "rituals"})
    assert created.status_code == 200
    task_id = created.json()["task"]["id"]
    assert other.get(f"/api/dashboard/invitations/{inv['id']}/tasks").status_code == 404
    assert host.patch(f"/api/dashboard/invitations/{inv['id']}/tasks/{task_id}", json={"done": True}).json()["task"]["done"] is True
    assert len(host.get(f"/api/dashboard/invitations/{inv['id']}/tasks").json()["tasks"]) == 1
    assert host.delete(f"/api/dashboard/invitations/{inv['id']}/tasks/{task_id}").status_code == 200
