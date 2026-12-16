"""Authentication routes: email OTP, sessions, current user (FR-AUTH-001..004)."""
import re

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import User
from ..security import (
    create_otp,
    end_session,
    get_current_user,
    get_or_create_user,
    require_user,
    start_session,
    verify_otp,
)
from ..services.email_otp import get_mock_code, send_otp

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class OtpRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)


class OtpVerify(BaseModel):
    email: str
    code: str = Field(min_length=6, max_length=6)
    name: str = Field(default="", max_length=80)


@router.post("/otp")
def request_otp(body: OtpRequest, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=422, detail="Enter a valid email address")
    code, _ = create_otp(db, email)
    send_otp(email, code)
    return {"ok": True, "message": "If that email is valid, a code is on its way."}


@router.get("/dev-otp")
def dev_otp(email: str, db: Session = Depends(get_db)):
    """Mock provider only — returns the last issued code for local development."""
    if get_settings().otp_provider != "mock":
        raise HTTPException(status_code=404, detail="Not available")
    code = get_mock_code(email)
    if code is None:
        raise HTTPException(status_code=404, detail="No code issued for this email")
    return {"code": code}


@router.post("/verify")
def verify(body: OtpVerify, response: Response, db: Session = Depends(get_db)):
    email = body.email.strip().lower()
    if not verify_otp(db, email, body.code.strip()):
        raise HTTPException(status_code=401, detail="That code is incorrect or expired")
    user = get_or_create_user(db, email, body.name.strip())
    start_session(response, db, user)
    return {"ok": True, "user": {"id": user.id, "email": user.email, "name": user.name, "is_admin": user.is_admin}}


@router.get("/me")
def me(request: Request, db: Session = Depends(get_db)):
    user = get_current_user(request, db)
    if user is None:
        return {"user": None}
    return {"user": {"id": user.id, "email": user.email, "name": user.name, "is_admin": user.is_admin}}


@router.post("/logout")
def logout(response: Response, request: Request, db: Session = Depends(get_db)):
    end_session(response, request, db)
    return {"ok": True}
