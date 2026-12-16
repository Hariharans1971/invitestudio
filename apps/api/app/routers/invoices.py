"""Invoice download + regeneration routes (FR-INV-002/004, FR-ADM-005)."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Entitlement, Invoice, Order, User
from ..security import audit, require_user, require_admin

router = APIRouter(prefix="/api/invoices", tags=["invoices"])


@router.get("/{invoice_id}/download")
def download(invoice_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if invoice is None:
        raise HTTPException(status_code=404, detail="Invoice not found")
    entitlement = db.query(Entitlement).filter(Entitlement.id == invoice.entitlement_id).first()
    if entitlement is None or (entitlement.owner_id != user.id and not user.is_admin):
        # FR-INV-004: no existence leak for non-owners
        raise HTTPException(status_code=404, detail="Invoice not found")
    if invoice.status != "generated" or not invoice.storage_key:
        raise HTTPException(status_code=409, detail="Invoice is not available yet")
    from ..services.storage import invoice_path

    path = invoice_path(invoice.storage_key)
    if not path.exists():
        raise HTTPException(status_code=409, detail="Invoice file missing — regenerate it")
    return Response(
        content=path.read_bytes(),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="invitestudio-test-invoice-{invoice.reference}.pdf"'},
    )


@router.post("/{invoice_id}/regenerate")
def regenerate(invoice_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if invoice is None:
        raise HTTPException(status_code=404, detail="Invoice not found")
    entitlement = db.query(Entitlement).filter(Entitlement.id == invoice.entitlement_id).first()
    if entitlement is None:
        raise HTTPException(status_code=404, detail="Invoice not found")
    is_owner = entitlement.owner_id == user.id
    if not is_owner and not user.is_admin:
        raise HTTPException(status_code=404, detail="Invoice not found")
    if not user.is_admin:
        audit(db, user.id, "invoice.regenerate", invoice.reference)
    order = db.query(Order).filter(Order.id == entitlement.order_id).first()
    from ..routers.commerce import _ensure_invoice

    result = _ensure_invoice(db, order, entitlement) if order else {"status": "generation_failed"}
    db.refresh(invoice)
    return {"invoice": {"reference": invoice.reference, "version": invoice.version, "status": invoice.status},
            "result": result}
