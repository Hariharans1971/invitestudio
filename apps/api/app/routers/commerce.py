"""Commerce routes: orders, checkout, payment verification, webhooks (FR-PAY/FR-ORD/FR-PMV).

Key invariants:
- Server-determined price (FR-PAY-001).
- One open order per draft (FR-ORD-003).
- Idempotent verification: one entitlement + one logical invoice per purchase (FR-PMV-009).
- Paid-unpublished is recoverable without a second payment (FR-PAY-006).
"""
import json
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..models import Entitlement, Invitation, Invoice, Order, PaymentAttempt, User, VerifiedPayment
from ..security import audit, require_user
from ..services.invoice import generate_test_invoice_pdf
from ..services.payments import (
    MIN_ORDER_AMOUNT_PAISE,
    PaymentProviderError,
    ProviderAuthError,
    get_mock_provider,
    get_provider,
)

router = APIRouter(prefix="/api/commerce", tags=["commerce"])


def _order_ref() -> str:
    return f"ORD-{datetime.now(timezone.utc).strftime('%y%m%d')}-{secrets.token_hex(3).upper()}"


def _get_owned_order(db: Session, order_id: str, user: User) -> Order:
    order = db.query(Order).filter(Order.id == order_id, Order.owner_id == user.id).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


class CreateOrder(BaseModel):
    invitation_id: str


@router.post("/orders")
def create_order(body: CreateOrder, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = db.query(Invitation).filter(Invitation.id == body.invitation_id, Invitation.owner_id == user.id).first()
    if inv is None or inv.status == "deleted":
        raise HTTPException(status_code=404, detail="Invitation not found")

    # FR-CHK-009: already entitled → no checkout
    existing_entitlement = (
        db.query(Entitlement)
        .filter(Entitlement.invitation_id == inv.id, Entitlement.status == "active")
        .first()
    )
    if existing_entitlement is not None:
        raise HTTPException(status_code=409, detail="This invitation is already published — manage it in your dashboard")

    provider = get_provider()

    # FR-ORD-003: at most one OPEN order per draft for the active provider; resume it
    open_order = (
        db.query(Order)
        .filter(Order.invitation_id == inv.id, Order.status == "open")
        .order_by(Order.created_at.desc())
        .first()
    )
    if open_order is not None and open_order.provider != provider.name:
        open_order.status = "expired"
        db.commit()
        open_order = None

    if open_order is not None:
        order = open_order
    else:
        settings = get_settings()
        order = Order(
            reference=_order_ref(),
            owner_id=user.id,
            invitation_id=inv.id,
            amount_paise=settings.price_paise,  # server-authoritative snapshot (CBR-01)
            currency=settings.currency,
            provider=provider.name,
            draft_revision=inv.updated_at.isoformat() if inv.updated_at else "",
        )
        db.add(order)
        db.commit()
        db.refresh(order)

    # Server-owned price guard: Razorpay (and every provider) requires >= 100 paise.
    # A sub-minimum price is a deployment misconfiguration, not client input — fail
    # loudly with a clear message instead of an opaque provider error.
    if order.amount_paise < MIN_ORDER_AMOUNT_PAISE:
        raise HTTPException(
            status_code=500,
            detail=f"Server price configuration is below the payment provider minimum ({MIN_ORDER_AMOUNT_PAISE} paise)",
        )

    try:
        provider = get_provider()
        checkout = provider.create_order(db, order)
    except ProviderAuthError as exc:
        # Provider rejected our API credentials (Razorpay 401/403 or missing keys).
        # This is a SERVER configuration issue — surfaced as 502, not 401, because
        # 401 in this API means "caller session invalid" and would mislead clients.
        audit(db, user.id, "payment.provider_auth_failed", order.id, str(exc)[:200])
        raise HTTPException(
            status_code=502,
            detail="Payment provider rejected our API credentials (server configuration). Please contact support.",
        ) from exc
    except PaymentProviderError as exc:
        audit(db, "system", "payment.provider_error", order.id, str(exc)[:200])
        raise HTTPException(
            status_code=502,
            detail="Payment provider is unavailable. Your draft is safe — please try again shortly.",
        ) from exc
    return {
        "order": _serialize_order(order),
        "checkout": checkout,
        "test_mode": provider.name == "mock" or _is_test_key(provider),
    }


def _is_test_key(provider) -> bool:
    settings = get_settings()
    return bool(settings.razorpay_key_id.startswith("rzp_test_"))


def _serialize_order(order: Order) -> dict:
    return {
        "id": order.id,
        "reference": order.reference,
        "invitationId": order.invitation_id,
        "amountPaise": order.amount_paise,
        "currency": order.currency,
        "status": order.status,
        "provider": order.provider,
        "createdAt": order.created_at.isoformat(),
    }


class MockPay(BaseModel):
    order_id: str
    outcome: str  # success | failure | pending


@router.post("/mock-pay")
def mock_pay(body: MockPay, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Simulate a Razorpay test checkout result. Available only when provider=mock."""
    provider = get_mock_provider()
    if provider is None:
        raise HTTPException(status_code=404, detail="Mock payments unavailable (provider is not mock)")
    order = _get_owned_order(db, body.order_id, user)
    if order.provider_order_id is None:
        raise HTTPException(status_code=409, detail="Order has no provider order")
    provider.simulate(order.provider_order_id, body.outcome)
    return {"ok": True}


@router.post("/verify")
def verify_payment(body: dict, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Client-driven reconciliation (FR-PMV-005/010). Safe to call repeatedly."""
    order_id = body.get("order_id", "")
    order = _get_owned_order(db, order_id, user)
    result = _reconcile(db, order)
    return result


class ConfirmPayment(BaseModel):
    order_id: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


@router.post("/confirm")
def confirm_payment(body: ConfirmPayment, user: User = Depends(require_user), db: Session = Depends(get_db)):
    """Checkout handler callback (FR-PMV-003): verify the HMAC signature server-side,
    then settle only on captured status. Constant-time comparison inside the provider.
    A failed signature rejects the order entirely — no fulfilment, no retry as genuine.
    """
    order = _get_owned_order(db, body.order_id, user)
    if order.provider_order_id is None or body.razorpay_order_id != order.provider_order_id:
        audit(db, user.id, "payment.order_mismatch", order.id, "razorpay_order_id does not match server order")
        raise HTTPException(status_code=400, detail="Payment does not belong to this order")
    provider = get_provider()
    if not provider.verify_checkout_signature(order.provider_order_id, body.razorpay_payment_id, body.razorpay_signature):
        audit(db, user.id, "payment.signature_invalid", order.id)
        raise HTTPException(status_code=400, detail="Payment signature verification failed")
    status = provider.fetch_payment_status(order.provider_order_id, body.razorpay_payment_id)
    if status.get("status") == "captured" and status.get("captured"):
        result = _settle(
            db,
            order,
            provider_payment_id=body.razorpay_payment_id,
            provider_event_id=f"checkout:{body.razorpay_payment_id}",
            amount_paise=status.get("amount"),
            currency=status.get("currency"),
        )
        return result
    if status.get("status") == "failed":
        return {"status": "failed"}
    # Record authorized/pending attempt so /verify reconciliation knows the payment_id
    existing_attempt = (
        db.query(PaymentAttempt)
        .filter(PaymentAttempt.order_id == order.id, PaymentAttempt.provider_payment_id == body.razorpay_payment_id)
        .first()
    )
    if existing_attempt is None:
        db.add(PaymentAttempt(order_id=order.id, provider_payment_id=body.razorpay_payment_id, status="pending"))
        db.commit()
    return {"status": "pending", "order": _serialize_order(order)}


@router.post("/webhook")
async def webhook(request: Request, db: Session = Depends(get_db)):
    """Provider webhook (Razorpay test mode). Signature-verified; idempotent (FR-PMV-004/009)."""
    body = await request.body()
    signature = request.headers.get("x-razorpay-signature", "")
    provider = get_provider()
    if not provider.verify_webhook_signature(body, signature):
        audit(db, "system", "webhook.invalid_signature", detail="rejected")
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    import json

    event = json.loads(body)
    payload = event.get("payload", {})
    payment_entity = payload.get("payment", {}).get("entity", {})
    order_id = payment_entity.get("order_id", "")
    payment_id = payment_entity.get("payment_id", "")
    # Dedupe on the provider event id header when present (webhooks retry for ~24h).
    event_id = (
        request.headers.get("x-razorpay-event-id")
        or event.get("event_id")
        or f"{payment_id}:{event.get('type', 'unknown')}"
    )

    order = db.query(Order).filter(Order.provider_order_id == order_id).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Unknown order")
    status = payment_entity.get("status")
    if status == "failed":
        # Failed attempts never settle; order stays open and retryable.
        audit(db, "system", "webhook.payment_failed", order.id, payment_id)
        return {"ok": True, "ignored": True}
    if status not in ("captured",):
        return {"ok": True, "ignored": True}
    result = _settle(db, order, provider_payment_id=payment_id, provider_event_id=event_id,
                     amount_paise=payment_entity.get("amount"), currency=payment_entity.get("currency"))
    return {"ok": True, **result}


# ---- shared settlement logic (idempotent) ----

def _paid_order_response(db: Session, order: Order, *, idempotent: bool = False) -> dict:
    entitlement = (
        db.query(Entitlement)
        .filter(Entitlement.order_id == order.id)
        .first()
    ) or (
        db.query(Entitlement)
        .filter(Entitlement.owner_id == order.owner_id, Entitlement.invitation_id == order.invitation_id)
        .first()
    )
    invoice_result = _ensure_invoice(db, order, entitlement) if entitlement is not None else None
    out = {"status": "paid", "order": _serialize_order(order), "invoice": invoice_result}
    if idempotent:
        out["idempotent"] = True
    return out


def _reconcile(db: Session, order: Order) -> dict:
    provider = get_provider()
    if order.status == "paid":
        return _paid_order_response(db, order)
    if order.provider_order_id is None:
        return {"status": "open", "order": _serialize_order(order)}
    # Find the most recent attempt to reconcile against
    attempt = (
        db.query(PaymentAttempt)
        .filter(PaymentAttempt.order_id == order.id)
        .order_by(PaymentAttempt.created_at.desc())
        .first()
    )
    status = provider.fetch_payment_status(order.provider_order_id, attempt.provider_payment_id if attempt else "")
    if status.get("status") == "captured" and status.get("captured"):
        payment_id = status.get("provider_payment_id") or (attempt.provider_payment_id if attempt else None) or "pay_unknown"
        event_id = f"reconcile:{order.id}:{payment_id}"
        return _settle(db, order, provider_payment_id=payment_id, provider_event_id=event_id,
                       amount_paise=status.get("amount"), currency=status.get("currency"))
    return {"status": order.status, "order": _serialize_order(order), "providerStatus": status.get("status")}


def _settle(db: Session, order: Order, *, provider_payment_id: str, provider_event_id: str,
            amount_paise: int | None, currency: str | None) -> dict:
    """Idempotent settlement: verified payment -> entitlement -> order paid -> invoice."""
    if order.status == "paid":
        return _paid_order_response(db, order, idempotent=True)

    # FR-PMV-007: amount & currency must match the snapshot
    if amount_paise is not None and int(amount_paise) != order.amount_paise:
        audit(db, "system", "payment.amount_mismatch", order.id, f"expected {order.amount_paise} got {amount_paise}")
        raise HTTPException(status_code=422, detail="Payment amount does not match the order")
    if currency is not None and currency != order.currency:
        audit(db, "system", "payment.currency_mismatch", order.id, f"expected {order.currency} got {currency}")
        raise HTTPException(status_code=422, detail="Payment currency does not match the order")

    attempt = PaymentAttempt(order_id=order.id, provider_payment_id=provider_payment_id, status="verified")
    db.add(attempt)

    try:
        payment = VerifiedPayment(
            order_id=order.id,
            provider_payment_id=provider_payment_id,
            provider_event_id=provider_event_id,
            amount_paise=order.amount_paise,
            currency=order.currency,
        )
        db.add(payment)
        db.flush()
    except IntegrityError:
        # Duplicate webhook / repeated settlement (FR-PMV-009)
        db.rollback()
        order.status = "paid"
        db.commit()
        return _paid_order_response(db, order, idempotent=True)

    # FR-PMV-012: at most one entitlement per (owner, invitation)
    existing_entitlement = (
        db.query(Entitlement)
        .filter(Entitlement.owner_id == order.owner_id, Entitlement.invitation_id == order.invitation_id)
        .first()
    )
    duplicate_flag = False
    if existing_entitlement is None:
        entitlement = Entitlement(
            order_id=order.id,
            payment_id=payment.id,
            owner_id=order.owner_id,
            invitation_id=order.invitation_id,
            status="active",
        )
        db.add(entitlement)
        db.flush()
    else:
        duplicate_flag = True
        audit(db, "system", "payment.duplicate_capture", order.id,
              f"entitlement already exists for invitation {order.invitation_id}")
        entitlement = existing_entitlement

    order.status = "paid"
    db.commit()

    invoice_result = _ensure_invoice(db, order, entitlement)
    audit(db, "system", "payment.verified", order.id, f"payment {provider_payment_id}")
    db.refresh(order)
    return {"status": "paid", "order": _serialize_order(order), "invoice": invoice_result,
            "duplicate": duplicate_flag}


def _ensure_invoice(db: Session, order: Order, entitlement: Entitlement) -> dict:
    """One logical invoice per entitlement (FR-INV-007). Failure never blocks payment/publish (FR-INV-006)."""
    invoice = db.query(Invoice).filter(Invoice.entitlement_id == entitlement.id).first()
    if invoice is not None and invoice.status == "generated":
        return {"id": invoice.id, "reference": invoice.reference, "version": invoice.version, "status": "generated"}

    user = db.query(User).filter(User.id == order.owner_id).first()
    inv = db.query(Invitation).filter(Invitation.id == order.invitation_id).first()
    payment_ref = entitlement.payment.provider_payment_id if entitlement.payment else ""
    tamil_title = ""
    if inv is not None:
        try:
            content = json.loads(inv.content_json)
            tamil_title = (content.get("names") or {}).get("ta") or ""
        except (ValueError, TypeError):
            tamil_title = ""
    ref = invoice.reference if invoice else f"TI-{secrets.token_hex(4).upper()}"
    next_version = (invoice.version if invoice else 0) + 1
    try:
        pdf = generate_test_invoice_pdf(
            invoice_ref=ref,
            order_ref=order.reference,
            payment_ref=payment_ref,
            customer_email=user.email if user else "",
            customer_name=user.name if user else "",
            invitation_title=inv.title if inv else "",
            invitation_title_ta=tamil_title,
            category=inv.category if inv else "",
            amount_paise=order.amount_paise,
            currency=order.currency,
            payment_mode=f"{order.provider} test",
        )
        from ..services.storage import save_invoice_pdf

        key = f"{ref}-v{next_version}.pdf"
        save_invoice_pdf(key, pdf)
        if invoice is None:
            invoice = Invoice(
                entitlement_id=entitlement.id,
                reference=ref,
                version=next_version,
                status="generated",
                storage_key=key,
            )
            db.add(invoice)
        else:
            invoice.version = next_version
            invoice.status = "generated"
            invoice.storage_key = key
        db.commit()
        return {"id": invoice.id, "reference": invoice.reference, "version": invoice.version, "status": "generated"}
    except Exception as exc:  # FR-INV-006: generation failure must not invalidate payment
        db.rollback()
        if invoice is None:
            invoice = Invoice(
                entitlement_id=entitlement.id,
                reference=ref,
                version=next_version,
                status="generation_failed",
            )
            db.add(invoice)
        else:
            invoice.status = "generation_failed"
        db.commit()
        print(f"[invoice] generation failed for order {order.id}: {exc}")
        return {"id": invoice.id, "reference": invoice.reference, "version": invoice.version, "status": "generation_failed"}


@router.get("/orders")
def list_orders(user: User = Depends(require_user), db: Session = Depends(get_db)):
    orders = (
        db.query(Order)
        .filter(Order.owner_id == user.id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return {"orders": [_serialize_order(o) for o in orders]}
