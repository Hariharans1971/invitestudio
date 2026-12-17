"""Authentication: email + password login/register + sessions (FR-AUTH-001..004)."""
import re

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import User
from ..security import (
    authenticate_user,
    create_user,
    end_session,
    get_current_user,
    start_session,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PASSWORD_MIN = 8
PASSWORD_MAX = 128


class SignupRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=PASSWORD_MIN, max_length=PASSWORD_MAX)
    name: str = Field(default="", max_length=80)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=PASSWORD_MAX)


class AuthResponse(BaseModel):
    ok: bool
    user: dict | None = None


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


@router.post("/signup", response_model=AuthResponse)
def signup(body: SignupRequest, response: Response, db: Session = Depends(get_db)):
    email = _validate_email(body.email)
    _validate_password(body.password)
    user = create_user(db, email, body.password, body.name.strip())
    start_session(response, db, user)  # signup logs the new user straight in
    return {"ok": True, "user": {"id": user.id, "email": user.email, "name": user.name, "is_admin": user.is_admin}}


@router.post("/login", response_model=AuthResponse)
def login(body: LoginRequest, response: Response, db: Session = Depends(get_db)):
    email = _validate_email(body.email)
    user = authenticate_user(db, email, body.password)
    if user is None:
        raise HTTPException(status_code=401, detail="Incorrect email or password.")
    start_session(response, db, user)
    return {"ok": True, "user": {"id": user.id, "email": user.email, "name": user.name, "is_admin": user.is_admin}}


@router.get("/me", response_model=AuthResponse)
def me(request: Request, db: Session = Depends(get_db)):
    user = get_current_user(request, db)
    if user is None:
        return {"ok": False, "user": None}
    return {"ok": True, "user": {"id": user.id, "email": user.email, "name": user.name, "is_admin": user.is_admin}}


@router.post("/logout", response_model=AuthResponse)
def logout(response: Response, request: Request, db: Session = Depends(get_db)):
    end_session(response, request, db)
    return {"ok": True, "user": None}
