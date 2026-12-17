"""Auth tests: email + password signup/login, sessions, ownership (FR-AUTH-001..004, NFR-SEC-001/002)."""
from conftest import auth_client

PASSWORD = "correct-horse-battery"


def test_password_hash_roundtrip():
    """hash_password output must verify — locks the stored format against drift."""
    from app.security import hash_password, verify_password

    stored = hash_password(PASSWORD)
    assert verify_password(PASSWORD, stored)
    assert not verify_password("wrong-password", stored)
    assert not verify_password(PASSWORD, "garbage")


def test_signup_creates_user_and_session(client):
    r = client.post(
        "/api/auth/signup",
        json={"email": "newhost@example.com", "password": PASSWORD, "name": "New Host"},
    )
    assert r.status_code == 200
    assert r.json()["user"]["email"] == "newhost@example.com"

    # Signup logs the user straight in: session cookie is set and /me agrees
    r = client.get("/api/auth/me")
    assert r.json()["user"]["email"] == "newhost@example.com"


def test_login_flow(client):
    client.post("/api/auth/signup", json={"email": "loginhost@example.com", "password": PASSWORD})
    client.post("/api/auth/logout")

    r = client.post("/api/auth/login", json={"email": "loginhost@example.com", "password": PASSWORD})
    assert r.status_code == 200
    r = client.get("/api/auth/me")
    assert r.json()["user"]["email"] == "loginhost@example.com"


def test_invalid_email_rejected(client):
    r = client.post("/api/auth/signup", json={"email": "not-an-email", "password": PASSWORD})
    assert r.status_code == 422


def test_short_password_rejected(client):
    r = client.post("/api/auth/signup", json={"email": "short@example.com", "password": "short"})
    assert r.status_code == 422


def test_duplicate_email_conflict(client):
    client.post("/api/auth/signup", json={"email": "dupe@example.com", "password": PASSWORD})
    r = client.post("/api/auth/signup", json={"email": "dupe@example.com", "password": PASSWORD})
    assert r.status_code == 409


def test_wrong_password_rejected(client):
    client.post("/api/auth/signup", json={"email": "x@example.com", "password": PASSWORD})
    client.post("/api/auth/logout")
    r = client.post("/api/auth/login", json={"email": "x@example.com", "password": "wrong-password"})
    assert r.status_code == 401
    # Still not authenticated after a failed login
    assert client.get("/api/auth/me").json()["user"] is None


def test_unknown_email_rejected(client):
    r = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": PASSWORD})
    assert r.status_code == 401


def test_logout_ends_session(client):
    client.post("/api/auth/signup", json={"email": "bye@example.com", "password": PASSWORD})
    r = client.post("/api/auth/logout")
    assert r.status_code == 200
    assert client.get("/api/auth/me").json()["user"] is None


def test_unauthenticated_access_denied(client):
    r = client.get("/api/invitations")
    assert r.status_code == 401
    # Full template library requires auth; curated showcase stays public
    assert client.get("/api/templates").status_code == 401
    assert client.get("/api/templates/wedding-01").status_code == 401
    showcase = client.get("/api/templates/showcase")
    assert showcase.status_code == 200
    assert len(showcase.json()["templates"]) == 5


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


def test_tampered_session_cookie_rejected(client):
    client.post("/api/auth/signup", json={"email": "tamper@example.com", "password": PASSWORD})
    raw = client.cookies.get("is_session")
    assert raw and "." in raw
    client.cookies.set("is_session", raw[:-4] + "0000")
    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["user"] is None
    assert me.json()["reason"] == "invalid_session"
    assert client.get("/api/invitations").status_code == 401


def test_expired_session_rejected_and_cleaned(client):
    from datetime import timedelta
    from app.db import SessionLocal
    from app.models import Session as SessionModel
    from app.security import utcnow, verify_signed_session

    client.post("/api/auth/signup", json={"email": "expired@example.com", "password": PASSWORD})
    sid = verify_signed_session(client.cookies.get("is_session"))
    assert sid is not None
    db = SessionLocal()
    try:
        s = db.query(SessionModel).filter(SessionModel.id == sid).first()
        s.expires_at = utcnow() - timedelta(minutes=5)
        db.commit()
    finally:
        db.close()

    me = client.get("/api/auth/me")
    assert me.json()["user"] is None
    assert me.json()["reason"] == "session_expired"
    assert client.get("/api/invitations").status_code == 401


def test_https_proxy_sets_secure_cookie(client):
    r = client.post(
        "/api/auth/signup",
        json={"email": "httpsuser@example.com", "password": PASSWORD},
        headers={"X-Forwarded-Proto": "https"},
    )
    assert r.status_code == 200
    set_cookie = r.headers.get("set-cookie", "").lower()
    assert "httponly" in set_cookie
    assert "samesite=lax" in set_cookie
    assert "secure" in set_cookie


def test_password_recovery_flow_and_session_revocation(client):
    client.post("/api/auth/signup", json={"email": "recover@example.com", "password": PASSWORD})
    old_cookie = client.cookies.get("is_session")

    # Request reset
    r = client.post("/api/auth/forgot-password", json={"email": "recover@example.com"})
    assert r.status_code == 200
    code = client.get("/api/auth/dev-otp?email=recover@example.com").json()["code"]

    # Wrong code fails
    bad = client.post(
        "/api/auth/reset-password",
        json={"email": "recover@example.com", "code": "000000", "new_password": "new-secure-password"},
    )
    assert bad.status_code == 400

    # Correct code resets password and issues new session
    ok = client.post(
        "/api/auth/reset-password",
        json={"email": "recover@example.com", "code": code, "new_password": "new-secure-password"},
    )
    assert ok.status_code == 200
    assert ok.json()["user"]["email"] == "recover@example.com"

    # Old password rejected; new password accepted
    client.post("/api/auth/logout")
    assert client.post("/api/auth/login", json={"email": "recover@example.com", "password": PASSWORD}).status_code == 401
    assert (
        client.post(
            "/api/auth/login", json={"email": "recover@example.com", "password": "new-secure-password"}
        ).status_code
        == 200
    )

    # Prior session cookie was revoked on reset
    client.cookies.set("is_session", old_cookie)
    assert client.get("/api/auth/me").json()["user"] is None


def test_postgres_url_normalization():
    from app.config import Settings

    s1 = Settings(database_url="postgres://u:p@host:5432/db?sslmode=require")
    s2 = Settings(database_url="postgresql://u:p@host:5432/db")
    assert s1.database_url == "postgresql+psycopg://u:p@host:5432/db?sslmode=require"
    assert s2.database_url == "postgresql+psycopg://u:p@host:5432/db"
