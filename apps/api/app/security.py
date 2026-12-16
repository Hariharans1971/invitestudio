"""Authentication: email OTP + signed session cookies + ownership helpers (NFR-SEC-001/002)."""
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db
from .models import OtpCode, Session as SessionModel, User

SESSION_COOKIE = "is_session"


def utcnow() -> datetime:
    """Naive UTC consistent with model defaults (SQLite compatibility)."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def hash_otp(email: str, code: str) -> str:
    settings = get_settings()
    return hmac.new(settings.secret.encode(), f"{email}:{code}".encode(), hashlib.sha256).hexdigest()


def create_otp(db: Session, email: str) -> tuple[str, str]:
    """Create an OTP for email. Returns (plain_code_for_mock_provider, otp_id)."""
    code = f"{secrets.randbelow(1_000_000):06d}"
    settings = get_settings()
    otp = OtpCode(
        email=email.lower(),
        code_hash=hash_otp(email, code),
        expires_at=utcnow() + timedelta(seconds=settings.otp_ttl_seconds),
    )
    db.add(otp)
    db.commit()
    return code, otp.id


def verify_otp(db: Session, email: str, code: str) -> bool:
    settings = get_settings()
    otp = (
        db.query(OtpCode)
        .filter(OtpCode.email == email.lower(), OtpCode.consumed.is_(False))
        .order_by(OtpCode.created_at.desc())
        .first()
    )
    if otp is None:
        return False
    if otp.expires_at < utcnow():
        return False
    if otp.attempts >= 5:
        return False
    if not hmac.compare_digest(otp.code_hash, hash_otp(email, code)):
        otp.attempts += 1
        db.commit()
        return False
    otp.consumed = True
    db.commit()
    return True


def get_or_create_user(db: Session, email: str, name: str = "") -> User:
    user = db.query(User).filter(User.email == email.lower()).first()
    if user is None:
        user = User(email=email.lower(), name=name or email.split("@")[0])
        db.add(user)
        db.commit()
        db.refresh(user)
    elif name and not user.name:
        user.name = name
        db.commit()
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
