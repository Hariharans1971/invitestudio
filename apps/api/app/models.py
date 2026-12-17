"""ORM models — requirements level per Phase 03C §4 (no schema design here beyond persistence)."""
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


def _uuid() -> str:
    return uuid.uuid4().hex


def _now() -> datetime:
    """Naive UTC — SQLite returns naive datetimes; all comparisons must match."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(80), default="")
    password_hash: Mapped[str | None] = mapped_column(String(256), nullable=True)
    is_admin: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)

    invitations: Mapped[list["Invitation"]] = relationship(back_populates="owner")


class OtpCode(Base):
    __tablename__ = "otp_codes"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(String(254), index=True)
    code_hash: Mapped[str] = mapped_column(String(128))
    expires_at: Mapped[datetime] = mapped_column(DateTime())
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    consumed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)


class Session(Base):
    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)  # signed token id
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime())
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)


class Invitation(Base):
    __tablename__ = "invitations"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    owner_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(120), default="")
    category: Mapped[str] = mapped_column(String(32))
    template_id: Mapped[str] = mapped_column(String(64))
    content_json: Mapped[str] = mapped_column(Text, default="{}")
    status: Mapped[str] = mapped_column(String(24), default="draft")  # draft|published|unpublished|expired|deleted
    slug: Mapped[str | None] = mapped_column(String(32), unique=True, nullable=True, index=True)
    password_hash: Mapped[str | None] = mapped_column(String(128), nullable=True)
    first_published_at: Mapped[datetime | None] = mapped_column(DateTime(), nullable=True)
    entitlement_end: Mapped[str | None] = mapped_column(String(10), nullable=True)  # ISO date
    rsvp_deadline: Mapped[str | None] = mapped_column(String(16), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(), default=_now, onupdate=_now)

    owner: Mapped["User"] = relationship(back_populates="invitations")
    orders: Mapped[list["Order"]] = relationship(back_populates="invitation")


class MediaObject(Base):
    __tablename__ = "media_objects"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    owner_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    invitation_id: Mapped[str | None] = mapped_column(ForeignKey("invitations.id"), nullable=True)
    storage_key: Mapped[str] = mapped_column(String(128), unique=True)
    content_type: Mapped[str] = mapped_column(String(64))
    width_px: Mapped[int] = mapped_column(Integer, default=0)
    height_px: Mapped[int] = mapped_column(Integer, default=0)
    size_bytes: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)


class Order(Base):
    __tablename__ = "orders"
    __table_args__ = (UniqueConstraint("provider_order_id", name="uq_orders_provider_order"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    reference: Mapped[str] = mapped_column(String(40), unique=True)  # ORD-…
    owner_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    invitation_id: Mapped[str] = mapped_column(ForeignKey("invitations.id"), index=True)
    amount_paise: Mapped[int] = mapped_column(Integer)  # price snapshot
    currency: Mapped[str] = mapped_column(String(3), default="INR")
    status: Mapped[str] = mapped_column(String(16), default="open")  # open|paid|cancelled|expired
    provider: Mapped[str] = mapped_column(String(16), default="mock")
    provider_order_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    # Snapshot of the draft's updated_at (ISO-8601) at order time. SQLite's
    # dynamic typing hid this as a string-in-integer; Postgres rejects it, so
    # the column type now matches what commerce.py actually writes.
    draft_revision: Mapped[str] = mapped_column(String(64), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(), default=_now, onupdate=_now)

    invitation: Mapped["Invitation"] = relationship(back_populates="orders")
    attempts: Mapped[list["PaymentAttempt"]] = relationship(back_populates="order")
    payment: Mapped["VerifiedPayment | None"] = relationship(
        back_populates="order", uselist=False, cascade="all, delete-orphan"
    )
    entitlement: Mapped["Entitlement | None"] = relationship(
        back_populates="order", uselist=False, cascade="all, delete-orphan"
    )


class PaymentAttempt(Base):
    __tablename__ = "payment_attempts"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    order_id: Mapped[str] = mapped_column(ForeignKey("orders.id"), index=True)
    provider_payment_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    status: Mapped[str] = mapped_column(String(16), default="attempted")  # attempted|pending|verified|failed|cancelled
    outcome_detail: Mapped[str] = mapped_column(String(200), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)

    order: Mapped["Order"] = relationship(back_populates="attempts")


class VerifiedPayment(Base):
    __tablename__ = "verified_payments"
    __table_args__ = (UniqueConstraint("provider_event_id", name="uq_verified_provider_event"),)

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    order_id: Mapped[str] = mapped_column(ForeignKey("orders.id"), unique=True)
    provider_payment_id: Mapped[str] = mapped_column(String(64), index=True)
    provider_event_id: Mapped[str] = mapped_column(String(96), unique=True)  # idempotency key
    amount_paise: Mapped[int] = mapped_column(Integer)
    currency: Mapped[str] = mapped_column(String(3))
    verified_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)

    order: Mapped["Order"] = relationship(back_populates="payment")
    entitlement: Mapped["Entitlement | None"] = relationship(back_populates="payment")


class Entitlement(Base):
    __tablename__ = "entitlements"
    __table_args__ = (
        UniqueConstraint("order_id", name="uq_entitlement_order"),
        UniqueConstraint("owner_id", "invitation_id", name="uq_entitlement_owner_invitation"),
    )

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    order_id: Mapped[str] = mapped_column(ForeignKey("orders.id"))
    payment_id: Mapped[str] = mapped_column(ForeignKey("verified_payments.id"))
    owner_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    invitation_id: Mapped[str] = mapped_column(ForeignKey("invitations.id"), index=True)
    status: Mapped[str] = mapped_column(String(16), default="active")  # active|expired|revoked
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)

    order: Mapped["Order"] = relationship(back_populates="entitlement")
    payment: Mapped["VerifiedPayment"] = relationship(back_populates="entitlement")
    invoice: Mapped["Invoice | None"] = relationship(back_populates="entitlement", uselist=False)


class Invoice(Base):
    __tablename__ = "invoices"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    entitlement_id: Mapped[str] = mapped_column(ForeignKey("entitlements.id"), unique=True)
    reference: Mapped[str] = mapped_column(String(40), unique=True)  # TI-…
    version: Mapped[int] = mapped_column(Integer, default=1)
    status: Mapped[str] = mapped_column(String(16), default="generated")  # generated|generation_failed
    storage_key: Mapped[str | None] = mapped_column(String(160), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)

    entitlement: Mapped["Entitlement"] = relationship(back_populates="invoice")


class RsvpSubmission(Base):
    __tablename__ = "rsvp_submissions"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    invitation_id: Mapped[str] = mapped_column(ForeignKey("invitations.id"), index=True)
    token: Mapped[str] = mapped_column(String(64), unique=True, index=True)  # response token (FR-RSVP-004)
    mode: Mapped[str] = mapped_column(String(12), default="individual")  # individual|family
    representative_name: Mapped[str] = mapped_column(String(80), default="")
    member_names_json: Mapped[str] = mapped_column(Text, default="[]")
    attendee_count: Mapped[int] = mapped_column(Integer, default=1)
    attendance_json: Mapped[str] = mapped_column(Text, default="[]")  # [{ceremonyId, count}]
    message: Mapped[str] = mapped_column(String(500), default="")
    submitted_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(), default=_now, onupdate=_now)


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    actor: Mapped[str] = mapped_column(String(64))  # user id | "system" | "admin"
    action: Mapped[str] = mapped_column(String(64))
    target: Mapped[str] = mapped_column(String(128), default="")
    detail: Mapped[str] = mapped_column(String(500), default="")  # never sensitive payloads
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)


class ContentReport(Base):
    __tablename__ = "content_reports"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    invitation_id: Mapped[str] = mapped_column(ForeignKey("invitations.id"), index=True)
    reason: Mapped[str] = mapped_column(String(300), default="")
    status: Mapped[str] = mapped_column(String(16), default="open")  # open|resolved|dismissed
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)


class RsvpLogistics(Base):
    """Optional catering, stay, and transport preferences linked 1:1 to RsvpSubmission."""

    __tablename__ = "rsvp_logistics"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    submission_id: Mapped[str] = mapped_column(ForeignKey("rsvp_submissions.id"), unique=True, index=True)
    meal_preference: Mapped[str] = mapped_column(String(24), default="no-preference")
    accommodation_needed: Mapped[bool] = mapped_column(Boolean, default=False)
    transport_needed: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[str] = mapped_column(String(200), default="")
    updated_at: Mapped[datetime] = mapped_column(DateTime(), default=_now, onupdate=_now)


class EventTask(Base):
    """Per-invitation host planning checklist item (Phase 18)."""

    __tablename__ = "event_tasks"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_uuid)
    invitation_id: Mapped[str] = mapped_column(ForeignKey("invitations.id"), index=True)
    title: Mapped[str] = mapped_column(String(120))
    category: Mapped[str] = mapped_column(String(24), default="general")
    done: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(), default=_now)
