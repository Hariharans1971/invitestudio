"""Authentication: email + password login/register + sessions + password recovery (FR-AUTH-001..004)."""
import hashlib
import hmac
import re
import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import OtpCode, User
from ..rate_limit import enforce_rate_limit
from ..security import (
    audit,
    authenticate_user,
    clear_session_cookie,
    create_user,
    end_session,
    get_session_status,
    hash_password,
    revoke_user_sessions,
    start_session,
    utcnow,
)
from ..services.email_otp import get_mock_code, send_password_reset

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PASSWORD_MIN = 8
PASSWORD_MAX = 128
MAX_OTP_ATTEMPTS = 5


class SignupRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=PASSWORD_MIN, max_length=PASSWORD_MAX)
    name: str = Field(default="", max_length=80)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=PASSWORD_MAX)


class ForgotPasswordRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)


class ResetPasswordRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    code: str = Field(min_length=4, max_length=12)
    new_password: str = Field(min_length=PASSWORD_MIN, max_length=PASSWORD_MAX)


class AuthResponse(BaseModel):
    ok: bool
    user: dict | None = None
    reason: str | None = None


def _validate_email(email: str) -> str:
    email = email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=422, detail="Enter a valid email address")
    return email


def _validate_password(password: str) -> str:
    if len(password) < PASSWORD_MIN:
        raise HTTPException(
            status_code=422,
            detail=f"Password must be at least {PASSWORD_MIN} characters.",
        )
    return password


def _hash_otp(email: str, code: str) -> str:
    secret = get_settings().secret.encode("utf-8")
    return hmac.new(secret, f"{email.lower()}:{code}".encode("utf-8"), hashlib.sha256).hexdigest()


def _user_payload(user: User) -> dict:
    return {"id": user.id, "email": user.email, "name": user.name, "is_admin": user.is_admin}


@router.post("/signup", response_model=AuthResponse)
def signup(body: SignupRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    enforce_rate_limit(request, "auth:signup", get_settings().auth_rate_limit_per_minute)
    email = _validate_email(body.email)
    _validate_password(body.password)
    user = create_user(db, email, body.password, body.name.strip())
    start_session(response, db, user, request=request)  # signup logs the new user straight in
    audit(db, user.id, "auth.signup", user.id)
    return {"ok": True, "user": _user_payload(user)}


@router.post("/login", response_model=AuthResponse)
def login(body: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    enforce_rate_limit(request, "auth:login", get_settings().auth_rate_limit_per_minute)
    email = _validate_email(body.email)
    user = authenticate_user(db, email, body.password)
    if user is None:
        raise HTTPException(status_code=401, detail="Incorrect email or password.")
    start_session(response, db, user, request=request)
    audit(db, user.id, "auth.login", user.id)
    return {"ok": True, "user": _user_payload(user)}


@router.get("/me", response_model=AuthResponse)
def me(request: Request, response: Response, db: Session = Depends(get_db)):
    user, reason = get_session_status(request, db)
    if user is None:
        if reason is not None:
            clear_session_cookie(response, request=request)
        return {"ok": False, "user": None, "reason": reason}
    return {"ok": True, "user": _user_payload(user)}


@router.post("/logout", response_model=AuthResponse)
def logout(response: Response, request: Request, db: Session = Depends(get_db)):
    end_session(response, request, db)
    return {"ok": True, "user": None}


@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordRequest, request: Request, db: Session = Depends(get_db)):
    """Initiate password recovery via 6-digit email code (never leaks account existence)."""
    settings = get_settings()
    enforce_rate_limit(request, "auth:forgot", max(5, settings.auth_rate_limit_per_minute // 3))
    email = _validate_email(body.email)
    user = db.query(User).filter(User.email == email).first()
    if user is not None:
        code = f"{secrets.randbelow(900000) + 100000}"
        db.add(
            OtpCode(
                email=email,
                code_hash=_hash_otp(email, code),
                expires_at=utcnow() + timedelta(seconds=settings.otp_ttl_seconds),
            )
        )
        db.commit()
        send_password_reset(email, code)
        audit(db, user.id, "auth.forgot_password", user.id)
    return {
        "ok": True,
        "message": "If an account exists for this email, a verification code has been sent.",
    }


@router.post("/reset-password", response_model=AuthResponse)
def reset_password(
    body: ResetPasswordRequest, request: Request, response: Response, db: Session = Depends(get_db)
):
    """Complete password recovery with a valid code, revoking prior sessions."""
    settings = get_settings()
    enforce_rate_limit(request, "auth:reset", max(10, settings.auth_rate_limit_per_minute // 2))
    email = _validate_email(body.email)
    _validate_password(body.new_password)
    code = body.code.strip()

    otp = (
        db.query(OtpCode)
        .filter(OtpCode.email == email, OtpCode.consumed == False)  # noqa: E712
        .order_by(OtpCode.created_at.desc())
        .first()
    )
    if otp is None or otp.expires_at < utcnow():
        raise HTTPException(status_code=400, detail="Reset code is missing or expired. Request a new code.")
    if otp.attempts >= MAX_OTP_ATTEMPTS:
        raise HTTPException(status_code=429, detail="Too many failed attempts. Request a new reset code.")

    expected_hash = _hash_otp(email, code)
    if not secrets.compare_digest(otp.code_hash, expected_hash):
        otp.attempts += 1
        db.commit()
        raise HTTPException(status_code=400, detail="Invalid verification code.")

    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise HTTPException(status_code=400, detail="Invalid verification code.")

    otp.consumed = True
    user.password_hash = hash_password(body.new_password)
    db.commit()

    revoke_user_sessions(db, user.id)
    start_session(response, db, user, request=request)
    audit(db, user.id, "auth.password_reset", user.id)
    return {"ok": True, "user": _user_payload(user)}


@router.get("/dev-otp")
def dev_otp(email: str):
    """Local dev ONLY when otp_provider=mock (per apps/api/AGENTS.md)."""
    if get_settings().otp_provider != "mock":
        raise HTTPException(status_code=404, detail="Not found")
    code = get_mock_code(email)
    if not code:
        raise HTTPException(status_code=404, detail="No code issued for this email")
    return {"code": code}
