"""Invoice download + regeneration routes (FR-INV-002/004, FR-ADM-005)."""
import json

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Entitlement, Invitation, Invoice, Order, User
from ..security import audit, require_user, require_admin
from ..services.invoice import generate_test_invoice_pdf
from ..services.storage import invoice_path, save_invoice_pdf

router = APIRouter(prefix="/api/invoices", tags=["invoices"])


def _materialize_missing_pdf(db: Session, invoice: Invoice, entitlement: Entitlement) -> bytes | None:
    """Re-render a generated invoice PDF when ephemeral serverless storage (/tmp) lost the cached file."""
    order = db.query(Order).filter(Order.id == entitlement.order_id).first()
    if order is None:
        return None
    owner = db.query(User).filter(User.id == order.owner_id).first()
    inv = db.query(Invitation).filter(Invitation.id == order.invitation_id).first()
    payment_ref = entitlement.payment.provider_payment_id if entitlement.payment else ""
    tamil_title = ""
    if inv is not None:
        try:
            content = json.loads(inv.content_json)
            tamil_title = (content.get("names") or {}).get("ta") or ""
        except (ValueError, TypeError):
            tamil_title = ""
    pdf = generate_test_invoice_pdf(
        invoice_ref=invoice.reference,
        order_ref=order.reference,
        payment_ref=payment_ref,
        customer_email=owner.email if owner else "",
        customer_name=owner.name if owner else "",
        invitation_title=inv.title if inv else "",
        invitation_title_ta=tamil_title,
        category=inv.category if inv else "",
        amount_paise=order.amount_paise,
        currency=order.currency,
        payment_mode=f"{order.provider} test",
        issued_at=invoice.created_at,
    )
    if invoice.storage_key:
        save_invoice_pdf(invoice.storage_key, pdf)
    return pdf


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

    path = invoice_path(invoice.storage_key)
    if path.exists():
        pdf_bytes = path.read_bytes()
    else:
        pdf_bytes = _materialize_missing_pdf(db, invoice, entitlement)
        if pdf_bytes is None:
            raise HTTPException(status_code=409, detail="Invoice file missing — regenerate it")
    return Response(
        content=pdf_bytes,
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
