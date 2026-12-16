"""Live end-to-end journey smoke test against a running API (default :8000).

Journey: OTP auth → create invitation → content → health check → checkout order →
mock test payment → verify → publish → guest view → family RSVP (4/3/2) →
host dashboard responses → CSV export.

Run:  uv run python tests/e2e_journey.py   (API must be running, mock provider)
This is a manual verification script; the authoritative automated suite is pytest.
"""
import sys

import httpx

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000"

PASS = "✅"
FAIL = "❌"
results: list[tuple[bool, str]] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    results.append((ok, name))
    print(f"{PASS if ok else FAIL} {name}" + (f" — {detail}" if detail else ""))


def main() -> None:
    client = httpx.Client(base_url=BASE, timeout=20)

    # 1. Auth: OTP request + dev code + verify
    r = client.post("/api/auth/otp", json={"email": "e2e-host@example.com"})
    check("OTP requested", r.status_code == 200)
    code = client.get("/api/auth/dev-otp", params={"email": "e2e-host@example.com"}).json()["code"]
    r = client.post("/api/auth/verify", json={"email": "e2e-host@example.com", "code": code, "name": "E2E Host"})
    check("OTP verified + session", r.status_code == 200 and r.json()["user"]["email"] == "e2e-host@example.com")

    # 2. Create invitation
    r = client.post("/api/invitations", json={"category": "wedding", "template_id": "wedding-01"})
    check("Invitation created", r.status_code == 200)
    inv_id = r.json()["invitation"]["id"]

    # 3. Content: 3 ceremonies (worked example: Muhurtham/Reception/Grihapravesam)
    content = {
        "schemaVersion": 1,
        "title": "Karthik & Priya — E2E",
        "category": "wedding",
        "names": {"en": "Karthik & Priya", "ta": "கார்த்திக் & பிரியா"},
        "familyLines": [{"en": "weds daughter of Lakshmi & Subramanian", "ta": ""}],
        "wishesEnabled": True,
        "ceremonies": [
            {"id": "c1", "name": {"en": "Muhurtham", "ta": "முகூர்த்தம்"}, "date": "2027-02-10",
             "startTime": "06:30", "endTime": "07:30", "endsNextDay": False, "venueId": "v1"},
            {"id": "c2", "name": {"en": "Reception", "ta": ""}, "date": "2027-02-10",
             "startTime": "19:00", "endTime": "22:30", "endsNextDay": False, "venueId": "v1"},
            {"id": "c3", "name": {"en": "Grihapravesam", "ta": "கிருகப் பிரவேசம்"}, "date": "2027-02-17",
             "startTime": "09:00", "endTime": "12:00", "endsNextDay": False, "venueId": "v2"},
        ],
        "venues": [
            {"id": "v1", "name": {"en": "Sri Krishna Mandapam", "ta": ""}, "address": "1 Anna Salai, Chennai",
             "mapLink": "https://maps.google.com/?q=annasalai"},
            {"id": "v2", "name": {"en": "Family home", "ta": ""}, "address": "12 Gandhi Street, Madurai",
             "mapLink": "https://maps.google.com/?q=madurai"},
        ],
        "photos": [],
        "appearance": {"templateId": "wedding-01", "paletteId": "default", "typographyId": "default", "animationId": "default"},
        "languages": ["en", "ta"],
        "passwordHash": None,
        "rsvpDeadline": None,
    }
    r = client.patch(f"/api/invitations/{inv_id}", json={"content": content})
    check("Content saved", r.status_code == 200)

    # 4. Health check clean
    r = client.post(f"/api/invitations/{inv_id}/health")
    report = r.json()["report"]
    check("Health check: no blocking issues", report["publishEligible"], f"blocking={report['blockingCount']} warnings={report['warningCount']}")

    # 5. Checkout order (server-determined ₹99)
    r = client.post("/api/commerce/orders", json={"invitation_id": inv_id})
    check("Order created at ₹99", r.status_code == 200 and r.json()["order"]["amountPaise"] == 9900)
    order = r.json()["order"]

    # 6. Mock test payment + verification
    client.post("/api/commerce/mock-pay", json={"order_id": order["id"], "outcome": "success"})
    r = client.post("/api/commerce/verify", json={"order_id": order["id"]})
    check("Payment verified", r.json().get("status") == "paid")
    check("Invoice generated", r.json().get("invoice", {}).get("status") == "generated")

    # 7. Publish
    r = client.post(f"/api/invitations/{inv_id}/publish", json={})
    check("Published with opaque slug", r.status_code == 200 and bool(r.json()["invitation"]["slug"]))
    slug = r.json()["invitation"]["slug"]

    # 8. Guest views without account
    r = client.get(f"/api/guest/{slug}")
    check("Guest page loads (no account)", r.status_code == 200)
    check("Bilingual content present", r.json()["invitation"]["content"]["names"]["ta"] != "")

    # 9. Family RSVP — worked example: 4 people, attendance 4/3/2
    r = client.post(f"/api/guest/{slug}/rsvp", json={
        "mode": "family",
        "representativeName": "Lakshmi Subramanian",
        "memberNames": [],
        "attendeeCount": 4,
        "attendance": [
            {"ceremonyId": "c1", "count": 4},
            {"ceremonyId": "c2", "count": 3},
            {"ceremonyId": "c3", "count": 2},
        ],
        "message": "Saravananam! Everyone is excited.",
    })
    check("Family RSVP submitted (no account)", r.status_code == 200)
    token = r.json()["submission"]["token"]

    # 10. Host dashboard headcounts 4/3/2, one submission, NO pending count
    r = client.get(f"/api/dashboard/invitations/{inv_id}/responses")
    body = r.json()
    check("Dashboard: 1 submission, 4 people", body["submissionCount"] == 1 and body["totalAttendees"] == 4)
    check("Dashboard: per-ceremony 4/3/2",
          body["perCeremony"] == {"c1": 4, "c2": 3, "c3": 2}, str(body["perCeremony"]))
    check("No pending-guest metric", "pending" not in str(body).lower())

    # 11. CSV export
    r = client.get(f"/api/dashboard/invitations/{inv_id}/responses.csv")
    check("CSV export contains response", r.status_code == 200 and "Lakshmi Subramanian" in r.text)

    # 12. Token edit updates headcount
    r = client.put(f"/api/guest/rsvp/{token}", json={
        "mode": "family", "representativeName": "Lakshmi Subramanian", "memberNames": [],
        "attendeeCount": 4,
        "attendance": [{"ceremonyId": "c1", "count": 4}, {"ceremonyId": "c2", "count": 4}, {"ceremonyId": "c3", "count": 2}],
        "message": "",
    })
    check("RSVP edit via token", r.status_code == 200)
    body = client.get(f"/api/dashboard/invitations/{inv_id}/responses").json()
    check("Headcount updated to 4/4/2", body["perCeremony"] == {"c1": 4, "c2": 4, "c3": 2})

    # 13. Invoice download
    r = client.get("/api/dashboard/orders")
    invoice = next((o["invoice"] for o in r.json()["orders"] if o.get("invoice")), None)
    check("Invoice listed on order", invoice is not None)
    if invoice:
        r = client.get(f"/api/invoices/{invoice['id']}/download")
        check("Invoice PDF downloads", r.status_code == 200 and r.content[:4] == b"%PDF", f"{len(r.content)} bytes")

    # 14. Stable link after edit
    client.patch(f"/api/invitations/{inv_id}", json={"content": {**content, "venues": [
        {**content["venues"][0], "address": "1 Anna Salai, Chennai (Hall B)"}, content["venues"][1]]}})
    r = client.get(f"/api/guest/{slug}")
    check("Venue edit keeps same link", r.status_code == 200 and "Hall B" in r.text)

    # 15. Unauthorized access denied
    anon = httpx.Client(base_url=BASE, timeout=20)
    check("Anonymous cannot list invitations", anon.get("/api/invitations").status_code == 401)
    check("Anonymous cannot view responses", anon.get(f"/api/dashboard/invitations/{inv_id}/responses").status_code == 401)
    check("Invalid token rejected", anon.get("/api/guest/rsvp/not-a-real-token").status_code == 404)

    # Summary
    passed = sum(1 for ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} journey checks passed")
    if passed != len(results):
        sys.exit(1)


if __name__ == "__main__":
    main()
