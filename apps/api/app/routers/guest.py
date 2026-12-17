"""Public guest routes: invitation view, family RSVP, token-based editing (FR-GST/FR-RSVP).

Privacy invariants:
- No guest accounts (FR-RSVP-001).
- Response tokens grant access to ONE submission only (FR-RSVP-004/014).
- Shared links never identify non-responding guests; no pending counts (C4/C5).
"""
import hashlib
import io
import json
import os
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Invitation, RsvpLogistics, RsvpSubmission
from ..services.entitlement import compute_entitlement_end  # noqa: F401 (kept for parity)

router = APIRouter(prefix="/api/guest", tags=["guest"])

MAX_FAMILY_SIZE = 12


class RsvpAttendanceRow(BaseModel):
    ceremonyId: str
    count: int = Field(ge=0)


class RsvpSubmit(BaseModel):
    mode: str = Field(pattern="^(individual|family)$")
    representativeName: str = Field(default="", max_length=80)
    memberNames: list[str] = Field(default_factory=list)
    attendeeCount: int = Field(ge=1, le=MAX_FAMILY_SIZE)
    attendance: list[RsvpAttendanceRow] = Field(min_length=1)
    message: str = Field(default="", max_length=500)
    password: str | None = Field(default=None, max_length=64)
    mealPreference: str = Field(
        default="no-preference",
        pattern="^(vegetarian|vegan|non-veg|jain|no-preference)$",
    )
    accommodationNeeded: bool = False
    transportNeeded: bool = False
    logisticsNotes: str = Field(default="", max_length=200)


def _published_invitation(db: Session, slug: str) -> Invitation:
    inv = db.query(Invitation).filter(Invitation.slug == slug).first()
    if inv is None or inv.status == "deleted":
        raise HTTPException(status_code=404, detail="Invitation not found")
    if inv.status in ("unpublished", "expired"):
        raise HTTPException(status_code=410, detail="This invitation is no longer active")
    if inv.status != "published":
        raise HTTPException(status_code=404, detail="Invitation not found")
    return inv


def _check_password(inv: Invitation, password: str | None) -> None:
    if inv.password_hash and not password:
        raise HTTPException(status_code=401, detail="Password required")
    if inv.password_hash:
        candidate = hashlib.sha256((password or "").encode()).hexdigest()
        if not secrets.compare_digest(candidate, inv.password_hash):
            raise HTTPException(status_code=401, detail="Incorrect password")


def _rsvp_deadline(inv: Invitation, content: dict) -> datetime:
    """Default deadline = final ceremony end (Q3/R4); host override allowed but bounded."""
    if inv.rsvp_deadline:
        try:
            return datetime.fromisoformat(inv.rsvp_deadline)
        except ValueError:
            pass
    dates = sorted(c.get("date", "") for c in content.get("ceremonies", []) if c.get("date"))
    if dates:
        last = dates[-1]
        ends = [c.get("endTime", "23:59") for c in content.get("ceremonies", []) if c.get("date") == last]
        end_time = max(ends) if ends else "23:59"
        try:
            return datetime.fromisoformat(f"{last}T{end_time}:00+00:00")
        except ValueError:
            pass
    return datetime.now(timezone.utc)


@router.get("/{slug}")
def get_invitation(slug: str, password: str | None = None, db: Session = Depends(get_db)):
    inv = _published_invitation(db, slug)
    _check_password(inv, password)
    content = json.loads(inv.content_json)
    from ..templates_registry import get_template

    template = get_template(inv.template_id)
    return {
        "invitation": {
            "slug": inv.slug,
            "title": inv.title,
            "category": inv.category,
            "content": content,
            "template": template,
            "passwordProtected": bool(inv.password_hash),
            "rsvpDeadline": _rsvp_deadline(inv, content).isoformat(),
        }
    }


@router.post("/{slug}/rsvp")
def submit_rsvp(slug: str, body: RsvpSubmit, db: Session = Depends(get_db)):
    """Submit an individual or family RSVP. No account required (FR-RSVP-001/002)."""
    inv = _published_invitation(db, slug)
    _check_password(inv, body.password)
    content = json.loads(inv.content_json)

    deadline = _rsvp_deadline(inv, content)
    if datetime.now(timezone.utc) > deadline:
        raise HTTPException(status_code=410, detail="RSVPs are closed for this event")

    # Validate attendance against the invitation's ceremonies (server-authoritative)
    ceremony_ids = [c["id"] for c in content.get("ceremonies", []) if c.get("id")]
    seen: set[str] = set()
    for row in body.attendance:
        if row.ceremonyId not in ceremony_ids:
            raise HTTPException(status_code=422, detail="Unknown ceremony in attendance")
        if row.ceremonyId in seen:
            raise HTTPException(status_code=422, detail="Duplicate ceremony in attendance")
        seen.add(row.ceremonyId)
        if row.count > body.attendeeCount:
            raise HTTPException(status_code=422, detail="Attendance count must be between 0 and the attendee count")
    if not any(row.count > 0 for row in body.attendance):
        raise HTTPException(status_code=422, detail="Choose at least one ceremony")

    if body.mode == "family" and len(body.representativeName.strip()) < 2:
        raise HTTPException(status_code=422, detail="Who is responding for the family?")
    if body.mode == "family" and len(body.memberNames) > MAX_FAMILY_SIZE - 1:
        raise HTTPException(status_code=422, detail="Too many member names")

    submission = RsvpSubmission(
        invitation_id=inv.id,
        token=secrets.token_urlsafe(24),
        mode=body.mode,
        representative_name=body.representativeName.strip()[:80],
        member_names_json=json.dumps([n.strip()[:80] for n in body.memberNames], ensure_ascii=False),
        attendee_count=body.attendeeCount,
        attendance_json=json.dumps([row.model_dump() for row in body.attendance]),
        message=body.message.strip()[:500],
    )
    db.add(submission)
    db.flush()
    logistics = RsvpLogistics(
        submission_id=submission.id,
        meal_preference=body.mealPreference,
        accommodation_needed=body.accommodationNeeded,
        transport_needed=body.transportNeeded,
        notes=body.logisticsNotes.strip()[:200],
    )
    db.add(logistics)
    db.commit()
    db.refresh(submission)
    return {"submission": _serialize_submission(submission, logistics)}


@router.get("/rsvp/{token}")
def get_own_rsvp(token: str, db: Session = Depends(get_db)):
    """Fetch one's own submission by token — never other guests' data (FR-RSVP-014)."""
    submission = db.query(RsvpSubmission).filter(RsvpSubmission.token == token).first()
    if submission is None:
        raise HTTPException(status_code=404, detail="This response link is no longer valid")
    inv = db.query(Invitation).filter(Invitation.id == submission.invitation_id).first()
    context = None
    if inv is not None:
        content = json.loads(inv.content_json)
        context = {
            "slug": inv.slug,
            "title": inv.title,
            "invitationStatus": inv.status,
            "ceremonies": [
                {
                    "id": c.get("id"),
                    "name": c.get("name") or {},
                    "date": c.get("date"),
                    "startTime": c.get("startTime"),
                }
                for c in content.get("ceremonies", [])
            ],
            "rsvpDeadline": _rsvp_deadline(inv, content).isoformat(),
        }
    logistics = db.query(RsvpLogistics).filter(RsvpLogistics.submission_id == submission.id).first()
    return {"submission": _serialize_submission(submission, logistics), "context": context}


@router.put("/rsvp/{token}")
def edit_own_rsvp(token: str, body: RsvpSubmit, db: Session = Depends(get_db)):
    """Edit one's own response until the deadline (FR-RSVP-007)."""
    submission = db.query(RsvpSubmission).filter(RsvpSubmission.token == token).first()
    if submission is None:
        raise HTTPException(status_code=404, detail="This response link is no longer valid")
    inv = db.query(Invitation).filter(Invitation.id == submission.invitation_id).first()
    if inv is None:
        raise HTTPException(status_code=404, detail="Invitation not found")
    content = json.loads(inv.content_json)
    deadline = _rsvp_deadline(inv, content)
    if datetime.now(timezone.utc) > deadline:
        raise HTTPException(status_code=410, detail="RSVPs are closed for this event")

    ceremony_ids = [c["id"] for c in content.get("ceremonies", []) if c.get("id")]
    seen: set[str] = set()
    for row in body.attendance:
        if row.ceremonyId not in ceremony_ids or row.ceremonyId in seen:
            raise HTTPException(status_code=422, detail="Invalid attendance")
        seen.add(row.ceremonyId)
        if row.count > body.attendeeCount:
            raise HTTPException(status_code=422, detail="Attendance count must be between 0 and the attendee count")
    if not any(row.count > 0 for row in body.attendance):
        raise HTTPException(status_code=422, detail="Choose at least one ceremony")

    submission.mode = body.mode
    submission.representative_name = body.representativeName.strip()[:80]
    submission.member_names_json = json.dumps([n.strip()[:80] for n in body.memberNames], ensure_ascii=False)
    submission.attendee_count = body.attendeeCount
    submission.attendance_json = json.dumps([row.model_dump() for row in body.attendance])
    submission.message = body.message.strip()[:500]
    logistics = db.query(RsvpLogistics).filter(RsvpLogistics.submission_id == submission.id).first()
    if logistics is None:
        logistics = RsvpLogistics(submission_id=submission.id)
        db.add(logistics)
    logistics.meal_preference = body.mealPreference
    logistics.accommodation_needed = body.accommodationNeeded
    logistics.transport_needed = body.transportNeeded
    logistics.notes = body.logisticsNotes.strip()[:200]
    db.commit()
    db.refresh(submission)
    return {"submission": _serialize_submission(submission, logistics)}


class ReportBody(BaseModel):
    reason: str = Field(default="", max_length=300)


@router.post("/{slug}/report")
def report_invitation(slug: str, body: ReportBody, db: Session = Depends(get_db)):
    """Guest-side report link (FR-ADM-003). Creates an admin review item."""
    from ..models import ContentReport

    inv = db.query(Invitation).filter(Invitation.slug == slug).first()
    if inv is None:
        raise HTTPException(status_code=404, detail="Invitation not found")
    report = ContentReport(invitation_id=inv.id, reason=body.reason[:300])
    db.add(report)
    db.commit()
    return {"ok": True}


@router.get("/{slug}/wishes")
def list_wishes(slug: str, password: str | None = None, db: Session = Depends(get_db)):
    """Public digital guestbook wishes (non-PII message + display name only)."""
    inv = _published_invitation(db, slug)
    _check_password(inv, password)
    content = json.loads(inv.content_json)
    if not content.get("wishesEnabled", True):
        return {"wishes": []}
    rows = (
        db.query(RsvpSubmission)
        .filter(RsvpSubmission.invitation_id == inv.id, RsvpSubmission.message != "")
        .order_by(RsvpSubmission.submitted_at.desc())
        .limit(40)
        .all()
    )
    return {
        "wishes": [
            {
                "name": (r.representative_name or "Well-wisher").strip(),
                "message": r.message,
                "submittedAt": r.submitted_at.isoformat(),
            }
            for r in rows
            if r.message.strip()
        ]
    }


@router.get("/{slug}/og.png")
def og_image(slug: str, db: Session = Depends(get_db)):
    """Generate a 1200x630 Open Graph PNG for WhatsApp/social link previews (FR-SHARE-001)."""
    from PIL import Image, ImageDraw, ImageFont

    inv = _published_invitation(db, slug)
    content = json.loads(inv.content_json)
    is_private = bool(inv.password_hash)

    bg_hex = "#fdfbf6"
    accent_hex = "#5c1a20"
    ink_hex = "#1f1a14"
    gold_hex = "#c99a3c"

    img = Image.new("RGB", (1200, 630), bg_hex)
    draw = ImageDraw.Draw(img)
    draw.rectangle([28, 28, 1172, 602], outline=gold_hex, width=3)
    draw.rectangle([42, 42, 1158, 588], outline=accent_hex, width=1)

    font_path = os.path.join(
        os.path.dirname(os.path.dirname(__file__)), "fonts", "NotoSansTamil-Regular.ttf"
    )
    try:
        font_lg = ImageFont.truetype(font_path, 54)
        font_md = ImageFont.truetype(font_path, 30)
        font_sm = ImageFont.truetype(font_path, 22)
    except OSError:
        font_lg = ImageFont.load_default()
        font_md = font_lg
        font_sm = font_lg

    if is_private:
        headline = "Private Invitation"
        sub = "Open the link and enter the host password to view details"
        kicker = "INVITESTUDIO"
    else:
        names = content.get("names") or {}
        headline = (names.get("en") or inv.title or "You're Invited")[:48]
        ceremonies = content.get("ceremonies") or []
        first_date = ceremonies[0].get("date", "") if ceremonies else ""
        kicker = f"INVITESTUDIO · {inv.category.replace('-', ' ').upper()}"
        sub = (inv.title or "")[:64] + (f" · {first_date}" if first_date else "")

    draw.text((88, 110), kicker, fill=accent_hex, font=font_sm)
    draw.text((88, 210), headline, fill=ink_hex, font=font_lg)
    if sub:
        draw.text((88, 305), sub, fill="#4a3f2f", font=font_md)
    draw.text((88, 515), "Tap to open invitation & RSVP", fill=accent_hex, font=font_sm)

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers={"Cache-Control": "public, max-age=300"},
    )


def _serialize_submission(submission: RsvpSubmission, logistics: RsvpLogistics | None = None) -> dict:
    return {
        "id": submission.id,
        "token": submission.token,
        "mode": submission.mode,
        "representativeName": submission.representative_name,
        "memberNames": json.loads(submission.member_names_json or "[]"),
        "attendeeCount": submission.attendee_count,
        "attendance": json.loads(submission.attendance_json or "[]"),
        "message": submission.message,
        "mealPreference": logistics.meal_preference if logistics else "no-preference",
        "accommodationNeeded": logistics.accommodation_needed if logistics else False,
        "transportNeeded": logistics.transport_needed if logistics else False,
        "logisticsNotes": logistics.notes if logistics else "",
        "submittedAt": submission.submitted_at.isoformat(),
        "updatedAt": submission.updated_at.isoformat(),
    }
