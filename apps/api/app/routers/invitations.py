"""Invitation lifecycle routes: drafts, content edits, health check, template switching,
duplication, publishing, unpublishing (FR-EDIT/FR-DRAFT/FR-HC/FR-SWITCH/FR-PUB)."""
import json
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..db import get_db
from ..health_rules import run_health_check
from ..models import Entitlement, Invitation, MediaObject, User
from ..security import audit, require_user
from ..services.entitlement import compute_entitlement_end
from ..templates_registry import TEMPLATES, get_template

router = APIRouter(prefix="/api/invitations", tags=["invitations"])


class CreateInvitation(BaseModel):
    category: str
    template_id: str


class UpdateContent(BaseModel):
    content: dict = Field(description="Template-independent content document (invitation-core schema)")


def _get_owned(db: Session, invitation_id: str, user: User) -> Invitation:
    inv = db.query(Invitation).filter(Invitation.id == invitation_id, Invitation.owner_id == user.id).first()
    if inv is None or inv.status == "deleted":
        raise HTTPException(status_code=404, detail="Invitation not found")
    return inv


def _active_entitlement(db: Session, invitation_id: str) -> Entitlement | None:
    return (
        db.query(Entitlement)
        .filter(Entitlement.invitation_id == invitation_id, Entitlement.status == "active")
        .first()
    )


def _final_event_date(content: dict) -> str | None:
    dates = [c.get("date") for c in content.get("ceremonies", []) if c.get("date")]
    return max(dates) if dates else None


@router.post("")
def create_invitation(body: CreateInvitation, user: User = Depends(require_user), db: Session = Depends(get_db)):
    template = get_template(body.template_id)
    if template is None:
        raise HTTPException(status_code=422, detail="Unknown template")
    if template["category"] != body.category:
        raise HTTPException(status_code=422, detail="Template does not match category")
    inv = Invitation(
        owner_id=user.id,
        title="",
        category=body.category,
        template_id=body.template_id,
        content_json=json.dumps({"schemaVersion": 1, "category": body.category}),
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)
    return {"invitation": _serialize(inv)}


@router.get("")
def list_invitations(user: User = Depends(require_user), db: Session = Depends(get_db)):
    items = (
        db.query(Invitation)
        .filter(Invitation.owner_id == user.id, Invitation.status != "deleted")
        .order_by(Invitation.updated_at.desc())
        .all()
    )
    return {"invitations": [_serialize(i) for i in items]}


@router.get("/{invitation_id}")
def get_invitation(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    return {"invitation": _serialize(inv, full=True)}


@router.patch("/{invitation_id}")
def update_content(invitation_id: str, body: UpdateContent, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Ordinary content edits. Allowed for drafts and published invitations within entitlement.
    Event-date changes recompute entitlement end (FR-PUB-011); edits never extend the 12-month floor."""
    inv = _get_owned(db, invitation_id, user)
    content = body.content
    if not isinstance(content, dict):
        raise HTTPException(status_code=422, detail="Content must be an object")
    title = str(content.get("title", ""))[:120]
    inv.title = title
    inv.content_json = json.dumps(content, ensure_ascii=False)
    if inv.status == "published" and inv.entitlement_end:
        final_event = _final_event_date(content)
        if final_event and inv.first_published_at:
            new_end = compute_entitlement_end(
                inv.first_published_at.date().isoformat(), final_event
            )
            # Never shorten below the existing floor; recompute from first publication (FR-PUB-011)
            inv.entitlement_end = max(inv.entitlement_end, new_end) if new_end < inv.entitlement_end else new_end
    db.commit()
    db.refresh(inv)
    return {"invitation": _serialize(inv, full=True)}


@router.post("/{invitation_id}/health")
def health(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    report = run_health_check(json.loads(inv.content_json))
    return {"report": report}


class SwitchRequest(BaseModel):
    template_id: str


@router.post("/{invitation_id}/switch-preview")
def switch_preview(invitation_id: str, body: SwitchRequest, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    target = get_template(body.template_id)
    if target is None:
        raise HTTPException(status_code=422, detail="Unknown template")
    from ..services.switching import preview_switch

    content = json.loads(inv.content_json)
    preview = preview_switch(content, target, published=inv.status == "published")
    return {"preview": preview}


@router.post("/{invitation_id}/switch")
def switch_template(invitation_id: str, body: SwitchRequest, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Apply a template switch. Post-payment cross-category switches are blocked (FR-SWITCH-009)."""
    inv = _get_owned(db, invitation_id, user)
    target = get_template(body.template_id)
    if target is None:
        raise HTTPException(status_code=422, detail="Unknown template")
    from ..services.switching import apply_switch, preview_switch

    content = json.loads(inv.content_json)
    preview = preview_switch(content, target, published=inv.status == "published")
    if preview["blockedPostPayment"]:
        raise HTTPException(
            status_code=409,
            detail="Cross-category changes after publishing create a new invitation. Duplicate this draft instead.",
        )
    new_content = apply_switch(content, target)
    inv.template_id = target["id"]
    inv.content_json = json.dumps(new_content, ensure_ascii=False)
    inv.title = str(new_content.get("title", inv.title))[:120]
    audit(db, user.id, "template.switch", inv.id, f"-> {target['id']}")
    db.commit()
    db.refresh(inv)
    return {"invitation": _serialize(inv, full=True), "preview": preview}


@router.post("/{invitation_id}/duplicate")
def duplicate(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Duplicate a draft — free (FR-DRAFT-003). Publishing the duplicate requires its own payment."""
    inv = _get_owned(db, invitation_id, user)
    copy = Invitation(
        owner_id=user.id,
        title=inv.title,
        category=inv.category,
        template_id=inv.template_id,
        content_json=inv.content_json,
        status="draft",
        rsvp_deadline=inv.rsvp_deadline,
    )
    db.add(copy)
    db.commit()
    db.refresh(copy)
    return {"invitation": _serialize(copy, full=True)}


@router.delete("/{invitation_id}")
def delete_invitation(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    inv.status = "deleted"
    inv.slug = None
    audit(db, user.id, "invitation.delete", inv.id)
    db.commit()
    return {"ok": True}


class PublishRequest(BaseModel):
    password: str | None = Field(default=None, min_length=8, max_length=64)


@router.post("/{invitation_id}/publish")
def publish(invitation_id: str, body: PublishRequest, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Publish gate: owner + active entitlement + zero blocking health errors (FR-PUB-001)."""
    inv = _get_owned(db, invitation_id, user)
    entitlement = _active_entitlement(db, inv.id)
    if entitlement is None:
        raise HTTPException(status_code=402, detail="Publishing requires a verified payment")
    content = json.loads(inv.content_json)
    report = run_health_check(content)
    if not report["publishEligible"]:
        raise HTTPException(status_code=422, detail={"detail": "Health check has blocking errors", "report": report})
    if body.password:
        import hashlib

        inv.password_hash = hashlib.sha256(body.password.encode()).hexdigest()
    if inv.first_published_at is None:
        inv.first_published_at = datetime.now(timezone.utc).replace(tzinfo=None)
    final_event = _final_event_date(content)
    inv.entitlement_end = compute_entitlement_end(
        inv.first_published_at.date().isoformat(), final_event or inv.first_published_at.date().isoformat()
    )
    if inv.slug is None:
        inv.slug = _unique_slug(db)
    inv.status = "published"
    audit(db, user.id, "invitation.publish", inv.id)
    db.commit()
    db.refresh(inv)
    return {"invitation": _serialize(inv, full=True)}


@router.post("/{invitation_id}/unpublish")
def unpublish(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    if inv.status != "published":
        raise HTTPException(status_code=409, detail="Invitation is not published")
    inv.status = "unpublished"
    audit(db, user.id, "invitation.unpublish", inv.id)
    db.commit()
    return {"ok": True}


def _unique_slug(db: Session) -> str:
    while True:
        slug = secrets.token_urlsafe(12)[:16]
        exists = db.query(Invitation).filter(Invitation.slug == slug).first()
        if exists is None:
            return slug


def _serialize(inv: Invitation, full: bool = False) -> dict:
    out = {
        "id": inv.id,
        "title": inv.title,
        "category": inv.category,
        "templateId": inv.template_id,
        "status": inv.status,
        "slug": inv.slug,
        "hasPassword": bool(inv.password_hash),
        "firstPublishedAt": inv.first_published_at.isoformat() if inv.first_published_at else None,
        "entitlementEnd": inv.entitlement_end,
        "updatedAt": inv.updated_at.isoformat(),
    }
    if full:
        out["content"] = json.loads(inv.content_json)
    return out
