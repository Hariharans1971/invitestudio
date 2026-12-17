"""Minimal platform administration (FR-ADM-001..010). Least privilege; audit-logged.

Prohibited: marking unverified payments successful, manual entitlement creation (FR-ADM-008).
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import AuditEvent, ContentReport, Entitlement, Invitation, Invoice, Order, User
from ..security import audit, require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/overview")
def overview(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return {
        "invitations": db.query(Invitation).filter(Invitation.status != "deleted").count(),
        "orders": db.query(Order).count(),
        "paidOrders": db.query(Order).filter(Order.status == "paid").count(),
        "openReports": db.query(ContentReport).filter(ContentReport.status == "open").count(),
    }


@router.get("/orders")
def list_orders(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    orders = db.query(Order).order_by(Order.created_at.desc()).limit(200).all()
    return {
        "orders": [
            {"reference": o.reference, "invitationId": o.invitation_id, "ownerId": o.owner_id,
             "amountPaise": o.amount_paise, "status": o.status, "provider": o.provider,
             "createdAt": o.created_at.isoformat()}
            for o in orders
        ]
    }


@router.get("/orders/{reference}")
def order_details(reference: str, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.reference == reference).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"order": {"reference": order.reference, "status": order.status,
                      "amountPaise": order.amount_paise, "provider": order.provider}}


@router.get("/audit")
def audit_log(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    events = db.query(AuditEvent).order_by(AuditEvent.created_at.desc()).limit(200).all()
    return {
        "events": [
            {"actor": e.actor, "action": e.action, "target": e.target, "detail": e.detail,
             "createdAt": e.created_at.isoformat()}
            for e in events
        ]
    }


@router.get("/reports")
def reports(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    items = db.query(ContentReport).order_by(ContentReport.created_at.desc()).limit(100).all()
    return {
        "reports": [
            {"id": r.id, "invitationId": r.invitation_id, "reason": r.reason,
             "status": r.status, "createdAt": r.created_at.isoformat()}
            for r in items
        ]
    }


class Takedown(BaseModel):
    action: str  # unpublish | dismiss


@router.post("/reports/{report_id}/resolve")
def resolve_report(report_id: str, body: Takedown, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    report = db.query(ContentReport).filter(ContentReport.id == report_id).first()
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")
    if body.action == "unpublish":
        inv = db.query(Invitation).filter(Invitation.id == report.invitation_id).first()
        if inv is not None:
            inv.status = "unpublished"
            audit(db, admin.id, "admin.takedown", inv.id, report.reason)
        report.status = "resolved"
    elif body.action == "dismiss":
        report.status = "dismissed"
        audit(db, admin.id, "admin.report_dismissed", report.id)
    else:
        raise HTTPException(status_code=422, detail="Unknown action")
    db.commit()
    return {"ok": True}


@router.get("/invoices")
def list_invoices(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    invoices = db.query(Invoice).order_by(Invoice.created_at.desc()).limit(200).all()
    return {
        "invoices": [
            {"id": i.id, "reference": i.reference, "version": i.version, "status": i.status,
             "createdAt": i.created_at.isoformat()}
            for i in invoices
        ]
    }


@router.post("/retention/run")
def run_retention_job(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    """Manually trigger the retention job (CBR-09). Production runs it on a schedule."""
    from ..retention import run_retention

    result = run_retention(db)
    audit(db, admin.id, "admin.retention_run", detail=str(result))
    return {"ok": True, **result}
