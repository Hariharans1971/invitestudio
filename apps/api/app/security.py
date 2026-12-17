"""Authentication: email + password + signed session cookies + ownership helpers (NFR-SEC-001/002)."""
import base64
import hashlib
import hmac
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


def is_https_request(request: Request | None) -> bool:
    """Determine whether the current request arrived over TLS (direct or proxied)."""
    settings = get_settings()
    if settings.cookie_secure is not None:
        return settings.cookie_secure
    if request is None:
        return False
    proto = request.headers.get("x-forwarded-proto", "").split(",")[0].strip().lower()
    if proto:
        return proto == "https"
    return request.url.scheme == "https"


def _session_sig(session_id: str) -> str:
    secret = get_settings().secret.encode("utf-8")
    return hmac.new(secret, session_id.encode("utf-8"), hashlib.sha256).hexdigest()[:24]


def sign_session_id(session_id: str) -> str:
    """Return an HMAC-signed cookie value `<session_id>.<sig>`."""
    return f"{session_id}.{_session_sig(session_id)}"


def verify_signed_session(cookie_value: str) -> str | None:
    """Verify cookie HMAC signature and return the underlying session_id, or None."""
    if not cookie_value or "." not in cookie_value:
        return None
    session_id, sig = cookie_value.rsplit(".", 1)
    if not session_id or not sig:
        return None
    expected = _session_sig(session_id)
    if not secrets.compare_digest(sig, expected):
        return None
    return session_id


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


def start_session(
    response: Response, db: Session, user: User, request: Request | None = None
) -> None:
    settings = get_settings()
    session_id = secrets.token_urlsafe(24)
    db.add(
        SessionModel(
            id=session_id,
            user_id=user.id,
            expires_at=utcnow() + timedelta(seconds=settings.session_max_age_seconds),
        )
    )
    db.commit()
    response.set_cookie(
        SESSION_COOKIE,
        sign_session_id(session_id),
        max_age=settings.session_max_age_seconds,
        httponly=True,
        samesite="lax",
        secure=is_https_request(request),
        path="/",
    )


def clear_session_cookie(response: Response, request: Request | None = None) -> None:
    response.delete_cookie(
        SESSION_COOKIE,
        path="/",
        samesite="lax",
        secure=is_https_request(request),
        httponly=True,
    )


def end_session(response: Response, request: Request, db: Session) -> None:
    raw = request.cookies.get(SESSION_COOKIE)
    if raw:
        session_id = verify_signed_session(raw)
        if session_id:
            db.query(SessionModel).filter(SessionModel.id == session_id).delete()
            db.commit()
    clear_session_cookie(response, request)


def revoke_user_sessions(db: Session, user_id: str) -> None:
    db.query(SessionModel).filter(SessionModel.user_id == user_id).delete()
    db.commit()


def get_session_status(request: Request, db: Session) -> tuple[User | None, str | None]:
    """Resolve current user and optional failure reason ('invalid_session' | 'session_expired')."""
    raw = request.cookies.get(SESSION_COOKIE)
    if not raw:
        return None, None
    session_id = verify_signed_session(raw)
    if not session_id:
        return None, "invalid_session"
    session = db.query(SessionModel).filter(SessionModel.id == session_id).first()
    if session is None:
        return None, "invalid_session"
    if session.expires_at < utcnow():
        db.delete(session)
        db.commit()
        return None, "session_expired"
    user = db.query(User).filter(User.id == session.user_id).first()
    if user is None:
        return None, "invalid_session"
    return user, None


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User | None:
    user, _ = get_session_status(request, db)
    return user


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
