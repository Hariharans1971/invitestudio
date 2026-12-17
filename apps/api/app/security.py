"""Authentication: email + password + signed session cookies + ownership helpers (NFR-SEC-001/002)."""
import base64
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db
from .models import Session as SessionModel, User

SESSION_COOKIE = "is_session"


def utcnow() -> datetime:
    """Naive UTC consistent with model defaults (SQLite compatibility)."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def hash_password(password: str) -> str:
    """Hash a password with PBKDF2-HMAC-SHA256 and a random 16-byte salt.

    Returns: "$pbkdf2-sha256$<base64_salt>$<base64_hash>"
    """
    salt = os.urandom(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 210_000)
    # Format verified by verify_password: "$pbkdf2-sha256$<salt>$<hash>" (4 parts on split)
    return f"$pbkdf2-sha256${base64.b64encode(salt).decode()}${base64.b64encode(dk).decode()}"


def verify_password(password: str, stored: str) -> bool:
    """Verify a password against a stored PBKDF2 hash."""
    try:
        parts = stored.split("$")
        if len(parts) != 4 or parts[0] != "" or parts[1] != "pbkdf2-sha256":
            return False
        salt = base64.b64decode(parts[2])
        expected = base64.b64decode(parts[3])
    except Exception:
        return False
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 210_000)
    return secrets.compare_digest(dk, expected)


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    """Look up user by email and verify password. Returns user or None."""
    user = db.query(User).filter(User.email == email.lower()).first()
    if user is None or not user.password_hash:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


def create_user(db: Session, email: str, password: str, name: str = "") -> User:
    """Create a new user with a hashed password."""
    email_l = email.lower()
    if db.query(User).filter(User.email == email_l).first():
        raise HTTPException(status_code=409, detail="An account already exists for this email.")
    user = User(
        email=email_l,
        name=name or email_l.split("@")[0],
        password_hash=hash_password(password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def start_session(response: Response, db: Session, user: User) -> None:
    settings = get_settings()
    token_id = secrets.token_urlsafe(32)
    db.add(
        SessionModel(
            id=token_id,
            user_id=user.id,
            expires_at=utcnow() + timedelta(seconds=settings.session_max_age_seconds),
        )
    )
    db.commit()
    response.set_cookie(
        SESSION_COOKIE,
        token_id,
        max_age=settings.session_max_age_seconds,
        httponly=True,
        samesite="lax",
        secure=False,  # localhost dev; set True behind TLS in production
        path="/",
    )


def end_session(response: Response, request: Request, db: Session) -> None:
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        db.query(SessionModel).filter(SessionModel.id == token).delete()
        db.commit()
    response.delete_cookie(SESSION_COOKIE, path="/")


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User | None:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        return None
    session = db.query(SessionModel).filter(SessionModel.id == token).first()
    if session is None or session.expires_at < utcnow():
        return None
    return db.query(User).filter(User.id == session.user_id).first()


def require_user(request: Request, db: Session = Depends(get_db)) -> User:
    user = get_current_user(request, db)
    if user is None:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user


def require_admin(request: Request, db: Session = Depends(get_db)) -> User:
    user = require_user(request, db)
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="Administrator access required")
    return user


def audit(db: Session, actor: str, action: str, target: str = "", detail: str = "") -> None:
    from .models import AuditEvent

    db.add(AuditEvent(actor=actor, action=action, target=target, detail=detail[:500]))
    db.commit()
