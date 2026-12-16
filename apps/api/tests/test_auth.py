"""Auth tests: OTP flow, sessions, ownership (FR-AUTH-001..003, NFR-SEC-001/002)."""
from conftest import auth_client


def test_otp_request_and_verify_flow(client):
    r = client.post("/api/auth/otp", json={"email": "newhost@example.com"})
    assert r.status_code == 200
    code = client.get("/api/auth/dev-otp", params={"email": "newhost@example.com"}).json()["code"]
    assert len(code) == 6

    r = client.post("/api/auth/verify", json={"email": "newhost@example.com", "code": code, "name": "New Host"})
    assert r.status_code == 200
    assert r.json()["user"]["email"] == "newhost@example.com"

    r = client.get("/api/auth/me")
    assert r.json()["user"]["email"] == "newhost@example.com"


def test_invalid_email_rejected(client):
    r = client.post("/api/auth/otp", json={"email": "not-an-email"})
    assert r.status_code == 422


def test_wrong_otp_rejected(client):
    client.post("/api/auth/otp", json={"email": "x@example.com"})
    r = client.post("/api/auth/verify", json={"email": "x@example.com", "code": "000000"})
    assert r.status_code == 401


def test_unauthenticated_access_denied(client):
    r = client.get("/api/invitations")
    assert r.status_code == 401


def test_ownership_isolation():
    c1 = auth_client("alice@example.com")
    c2 = auth_client("bob@example.com")

    r = c1.post("/api/invitations", json={"category": "wedding", "template_id": "wedding-01"})
    inv_id = r.json()["invitation"]["id"]

    # Bob cannot read, edit, publish or delete Alice's invitation
    assert c2.get(f"/api/invitations/{inv_id}").status_code == 404
    assert c2.patch(f"/api/invitations/{inv_id}", json={"content": {"title": "hacked"}}).status_code == 404
    assert c2.delete(f"/api/invitations/{inv_id}").status_code == 404
    assert c2.get(f"/api/dashboard/invitations/{inv_id}/responses").status_code == 404


def test_admin_requires_role():
    c = auth_client("plain@example.com")
    assert c.get("/api/admin/orders").status_code == 403
    admin = auth_client("admin@example.com", is_admin=True)
    assert admin.get("/api/admin/orders").status_code == 200
