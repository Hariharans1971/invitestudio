"""Host dashboard routes: responses, headcounts, CSV export (FR-RSVP-008/009, FR-DASH).

Invariant: NO pending-guest count is ever computed or displayed (C4/C5) — a shared
link cannot identify guests who have not responded.
"""
import csv
import io
import json

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Entitlement, EventTask, Invitation, Invoice, Order, RsvpLogistics, RsvpSubmission, User
from ..security import require_user

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def _get_owned(db: Session, invitation_id: str, user: User) -> Invitation:
    inv = db.query(Invitation).filter(Invitation.id == invitation_id, Invitation.owner_id == user.id).first()
    if inv is None or inv.status == "deleted":
        raise HTTPException(status_code=404, detail="Invitation not found")
    return inv


@router.get("/overview")
def overview(user: User = Depends(require_user), db: Session = Depends(get_db)):
    invitations = (
        db.query(Invitation)
        .filter(Invitation.owner_id == user.id, Invitation.status != "deleted")
        .all()
    )
    counts: dict[str, int] = {}
    for inv in invitations:
        counts[inv.status] = counts.get(inv.status, 0) + 1
    return {"counts": counts, "total": len(invitations)}


@router.get("/invitations/{invitation_id}")
def invitation_details(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    entitlement = (
        db.query(Entitlement)
        .filter(Entitlement.invitation_id == inv.id, Entitlement.status == "active")
        .first()
    )
    orders = db.query(Order).filter(Order.invitation_id == inv.id).order_by(Order.created_at.desc()).all()
    invoices = []
    if entitlement:
        invoices = db.query(Invoice).filter(Invoice.entitlement_id == entitlement.id).all()
    return {
        "invitation": {
            "id": inv.id,
            "title": inv.title,
            "category": inv.category,
            "status": inv.status,
            "slug": inv.slug,
            "entitlementEnd": inv.entitlement_end,
            "hasPaidOrder": any(o.status == "paid" for o in orders),
        },
        "entitlementActive": entitlement is not None,
        "orders": [
            {"reference": o.reference, "status": o.status, "amountPaise": o.amount_paise,
             "createdAt": o.created_at.isoformat()}
            for o in orders
        ],
        "invoices": [
            {"id": i.id, "reference": i.reference, "version": i.version, "status": i.status} for i in invoices
        ],
    }


@router.get("/invitations/{invitation_id}/responses")
def responses(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Response list + headcounts. No pending count (C4/C5). Cross-device duplicate
    flags are best-effort name-match warnings only — never rejections (K5/Q7)."""
    inv = _get_owned(db, invitation_id, user)
    content = json.loads(inv.content_json)
    ceremonies = [
        {"id": c.get("id"), "name": (c.get("name") or {}).get("en") or (c.get("name") or {}).get("ta") or "Ceremony"}
        for c in content.get("ceremonies", [])
    ]
    submissions = (
        db.query(RsvpSubmission)
        .filter(RsvpSubmission.invitation_id == inv.id)
        .order_by(RsvpSubmission.submitted_at.desc())
        .all()
    )
    per_ceremony = {c["id"]: 0 for c in ceremonies}
    sub_ids = [s.id for s in submissions]
    logistics_map: dict[str, RsvpLogistics] = {}
    if sub_ids:
        for lg in db.query(RsvpLogistics).filter(RsvpLogistics.submission_id.in_(sub_ids)).all():
            logistics_map[lg.submission_id] = lg
    meal_summary: dict[str, int] = {"vegetarian": 0, "vegan": 0, "non-veg": 0, "jain": 0, "no-preference": 0}
    accommodation_people = 0
    transport_people = 0

    rows = []
    name_counts: dict[str, int] = {}
    for s in submissions:
        attendance = json.loads(s.attendance_json or "[]")
        for row in attendance:
            cid = row.get("ceremonyId")
            if cid in per_ceremony:
                per_ceremony[cid] += int(row.get("count", 0))
        rep = s.representative_name.strip().lower()
        if rep:
            name_counts[rep] = name_counts.get(rep, 0) + 1
        lg = logistics_map.get(s.id)
        meal = lg.meal_preference if lg else "no-preference"
        meal_summary[meal] = meal_summary.get(meal, 0) + s.attendee_count
        if lg and lg.accommodation_needed:
            accommodation_people += s.attendee_count
        if lg and lg.transport_needed:
            transport_people += s.attendee_count
        rows.append({
            "id": s.id,
            "mode": s.mode,
            "representativeName": s.representative_name,
            "attendeeCount": s.attendee_count,
            "attendance": attendance,
            "message": s.message,
            "mealPreference": meal,
            "accommodationNeeded": lg.accommodation_needed if lg else False,
            "transportNeeded": lg.transport_needed if lg else False,
            "logisticsNotes": lg.notes if lg else "",
            "submittedAt": s.submitted_at.isoformat(),
            "updatedAt": s.updated_at.isoformat(),
            "possibleDuplicate": bool(rep) and name_counts.get(rep, 0) > 1,
        })
    # Total unique people = sum of attendee_count per submission (NOT across ceremonies)
    total_people = sum(s.attendee_count for s in submissions)
    return {
        "ceremonies": ceremonies,
        "submissionCount": len(rows),
        "totalAttendees": total_people,
        "perCeremony": per_ceremony,
        "mealSummary": meal_summary,
        "accommodationCount": accommodation_people,
        "transportCount": transport_people,
        "submissions": rows,
    }


@router.get("/invitations/{invitation_id}/responses.csv")
def export_csv(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    content = json.loads(inv.content_json)
    ceremonies = content.get("ceremonies", [])
    cer_names = {
        c.get("id"): (c.get("name") or {}).get("en") or (c.get("name") or {}).get("ta") or "Ceremony"
        for c in ceremonies
    }
    submissions = (
        db.query(RsvpSubmission)
        .filter(RsvpSubmission.invitation_id == inv.id)
        .order_by(RsvpSubmission.submitted_at.asc())
        .all()
    )
    sub_ids = [s.id for s in submissions]
    logistics_map: dict[str, RsvpLogistics] = {}
    if sub_ids:
        for lg in db.query(RsvpLogistics).filter(RsvpLogistics.submission_id.in_(sub_ids)).all():
            logistics_map[lg.submission_id] = lg
    buf = io.StringIO()
    writer = csv.writer(buf)
    header = [
        "Submitted at (UTC)",
        "Mode",
        "Representative",
        "Attendee count",
        "Members",
        "Meal preference",
        "Accommodation needed",
        "Transport needed",
        "Logistics notes",
        "Message",
    ]
    header += [f"Attending: {cer_names.get(cid, cid)}" for cid in cer_names]
    writer.writerow(header)
    for s in submissions:
        attendance = {row.get("ceremonyId"): row.get("count", 0) for row in json.loads(s.attendance_json or "[]")}
        members = json.loads(s.member_names_json or "[]")
        lg = logistics_map.get(s.id)
        row = [
            s.submitted_at.strftime("%Y-%m-%d %H:%M"),
            s.mode,
            s.representative_name,
            s.attendee_count,
            "; ".join(members),
            lg.meal_preference if lg else "no-preference",
            "yes" if (lg and lg.accommodation_needed) else "no",
            "yes" if (lg and lg.transport_needed) else "no",
            lg.notes if lg else "",
            s.message,
        ]
        row += [attendance.get(cid, 0) for cid in cer_names]
        writer.writerow(row)
    buf.seek(0)
    filename = f"invitestudio-responses-{inv.id[:8]}.csv"
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/orders")
def orders(user: User = Depends(require_user), db: Session = Depends(get_db)):
    orders = db.query(Order).filter(Order.owner_id == user.id).order_by(Order.created_at.desc()).all()
    invoices: dict[str, Invoice] = {}
    for o in orders:
        ent = db.query(Entitlement).filter(Entitlement.order_id == o.id).first()
        if ent:
            inv = db.query(Invoice).filter(Invoice.entitlement_id == ent.id).first()
            if inv:
                invoices[o.id] = inv
    return {
        "orders": [
            {
                "id": o.id,
                "reference": o.reference,
                "invitationId": o.invitation_id,
                "amountPaise": o.amount_paise,
                "status": o.status,
                "createdAt": o.created_at.isoformat(),
                "invoice": ({"id": invoices[o.id].id, "reference": invoices[o.id].reference,
                             "status": invoices[o.id].status, "version": invoices[o.id].version}
                            if o.id in invoices else None),
            }
            for o in orders
        ]
    }


class TaskCreateBody(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    category: str = Field(default="general", pattern="^(venue|catering|rituals|guests|general)$")


class TaskPatchBody(BaseModel):
    done: bool | None = None
    title: str | None = Field(default=None, min_length=2, max_length=120)


@router.get("/invitations/{invitation_id}/tasks")
def list_tasks(invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    rows = (
        db.query(EventTask)
        .filter(EventTask.invitation_id == inv.id)
        .order_by(EventTask.created_at.asc())
        .all()
    )
    return {
        "tasks": [
            {"id": t.id, "title": t.title, "category": t.category, "done": t.done}
            for t in rows
        ]
    }


@router.post("/invitations/{invitation_id}/tasks")
def create_task(invitation_id: str, body: TaskCreateBody, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    t = EventTask(invitation_id=inv.id, title=body.title.strip()[:120], category=body.category, done=False)
    db.add(t)
    db.commit()
    db.refresh(t)
    return {"task": {"id": t.id, "title": t.title, "category": t.category, "done": t.done}}


@router.patch("/invitations/{invitation_id}/tasks/{task_id}")
def patch_task(invitation_id: str, task_id: str, body: TaskPatchBody, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    t = db.query(EventTask).filter(EventTask.id == task_id, EventTask.invitation_id == inv.id).first()
    if t is None:
        raise HTTPException(status_code=404, detail="Task not found")
    if body.done is not None:
        t.done = body.done
    if body.title is not None:
        t.title = body.title.strip()[:120]
    db.commit()
    return {"task": {"id": t.id, "title": t.title, "category": t.category, "done": t.done}}


@router.delete("/invitations/{invitation_id}/tasks/{task_id}")
def delete_task(invitation_id: str, task_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = _get_owned(db, invitation_id, user)
    t = db.query(EventTask).filter(EventTask.id == task_id, EventTask.invitation_id == inv.id).first()
    if t is None:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(t)
    db.commit()
    return {"ok": True}
