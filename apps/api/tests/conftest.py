"""Test fixtures: isolated SQLite DB + FastAPI test client (no network, no secrets)."""
import os
import tempfile
from pathlib import Path

import pytest

_tmpdir = tempfile.mkdtemp(prefix="invitestudio-test-")
os.environ["INVITESTUDIO_DATABASE_URL"] = f"sqlite:///{Path(_tmpdir) / 'test.db'}"
os.environ["INVITESTUDIO_STORAGE_DIR"] = str(Path(_tmpdir) / "storage")
os.environ["INVITESTUDIO_PAYMENT_PROVIDER"] = "mock"
os.environ["INVITESTUDIO_OTP_PROVIDER"] = "mock"
os.environ["INVITESTUDIO_SECRET"] = "test-secret"

from fastapi.testclient import TestClient  # noqa: E402

from app.db import SessionLocal, init_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models import User  # noqa: E402
from app.security import start_session  # noqa: E402


@pytest.fixture(autouse=True)
def _fresh_db():
    from app.rate_limit import reset_rate_limits

    reset_rate_limits()
    init_db()
    yield


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def make_user(email: str, is_admin: bool = False) -> User:
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if user is None:
            user = User(email=email, name=email.split("@")[0], is_admin=is_admin)
            db.add(user)
            db.commit()
            db.refresh(user)
        return user
    finally:
        db.close()


def auth_client(email: str = "host@example.com", is_admin: bool = False) -> TestClient:
    """TestClient with an authenticated signed session cookie for the given user."""
    from datetime import datetime, timedelta, timezone

    from app.models import Session as SessionModel
    from app.security import SESSION_COOKIE, sign_session_id

    user = make_user(email, is_admin)
    c = TestClient(app)
    db = SessionLocal()
    try:
        token = f"test-{user.id}-{secrets.token_hex(4)}"
        db.add(SessionModel(id=token, user_id=user.id,
                            expires_at=datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(hours=1)))
        db.commit()
    finally:
        db.close()
    c.cookies.set(SESSION_COOKIE, sign_session_id(token))
    return c


import secrets  # noqa: E402


def create_published_ready_invitation(client: TestClient) -> dict:
    """Create a fully valid invitation (health-check clean) for commerce tests."""
    r = client.post("/api/invitations", json={"category": "wedding", "template_id": "wedding-01"})
    assert r.status_code == 200, r.text
    inv_id = r.json()["invitation"]["id"]
    content = valid_content()
    r = client.patch(f"/api/invitations/{inv_id}", json={"content": content})
    assert r.status_code == 200, r.text
    return {"id": inv_id, "content": content}


def valid_content() -> dict:
    return {
        "schemaVersion": 1,
        "title": "Karthik & Priya",
        "category": "wedding",
        "names": {"en": "Karthik & Priya", "ta": "கார்த்திக் & பிரியா"},
        "familyLines": [],
        "wishesEnabled": True,
        "ceremonies": [
            {
                "id": "c1",
                "name": {"en": "Muhurtham", "ta": "முகூர்த்தம்"},
                "date": "2027-01-10",
                "startTime": "06:30",
                "endTime": "07:30",
                "endsNextDay": False,
                "venueId": "v1",
            },
            {
                "id": "c2",
                "name": {"en": "Reception", "ta": ""},
                "date": "2027-01-10",
                "startTime": "19:00",
                "endTime": "22:00",
                "endsNextDay": False,
                "venueId": "v1",
            },
        ],
        "venues": [
            {
                "id": "v1",
                "name": {"en": "Sri Krishna Mandapam", "ta": ""},
                "address": "1 Anna Salai, Chennai",
                "mapLink": "https://maps.google.com/?q=annasalai",
            }
        ],
        "photos": [],
        "appearance": {"templateId": "wedding-01", "paletteId": "default", "typographyId": "default", "animationId": "default"},
        "languages": ["en", "ta"],
        "passwordHash": None,
        "rsvpDeadline": None,
    }
