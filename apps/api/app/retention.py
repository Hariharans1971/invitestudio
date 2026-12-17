"""RSVP retention cleanup (CBR-09 / FR-PRIV-001).

Identifiable RSVP information is deleted 90 days after the final event of an
invitation (or earlier on host request). Aggregated headcounts may persist for
the host's records; identifiable fields (names, member names, messages) are
scrubbed. Also expires invitations whose entitlement window has ended.

Invoked by: admin endpoint POST /api/admin/retention/run, or CLI:
    uv run python -m app.retention_job
Production scheduling (cron/worker) is an operational deployment concern.
"""
from datetime import date, datetime, timedelta, timezone

from sqlalchemy.orm import Session

from .db import SessionLocal
from .models import Invitation, RsvpSubmission

RETENTION_DAYS = 90


def _final_event_date(inv: Invitation) -> date | None:
    import json

    try:
        content = json.loads(inv.content_json)
    except (ValueError, TypeError):
        return None
    dates = [c.get("date") for c in content.get("ceremonies", []) if c.get("date")]
    if not dates:
        return None
    try:
        return date.fromisoformat(max(dates))
    except ValueError:
        return None


def run_retention(db: Session, now: datetime | None = None) -> dict:
    """Delete identifiable RSVP PII past retention; expire invitations past entitlement.

    Returns counts for operational logging (no PII in the return value).
    """
    now = now or datetime.now(timezone.utc).replace(tzinfo=None)
    cutoff = now - timedelta(days=RETENTION_DAYS)

    submissions = db.query(RsvpSubmission).all()
    invitations_by_id = {i.id: i for i in db.query(Invitation).all()}

    scrubbed = 0
    for sub in submissions:
        inv = invitations_by_id.get(sub.invitation_id)
        if inv is None:
            continue
        final = _final_event_date(inv)
        if final is None:
            continue
        # Retention clock starts at the final event date (end of day, IST-naive UTC consistent with models)
        if date(final.year, final.month, final.day) <= cutoff.date():
            if sub.representative_name or sub.message or sub.member_names_json not in ("", "[]", None):
                sub.representative_name = ""
                sub.message = ""
                sub.member_names_json = "[]"
                scrubbed += 1

    expired = 0
    for inv in db.query(Invitation).all():
        if inv.status in ("published", "unpublished") and inv.entitlement_end:
            try:
                end = date.fromisoformat(inv.entitlement_end)
            except ValueError:
                continue
            if end < cutoff.date():
                inv.status = "expired"
                expired += 1

    db.commit()
    return {"scrubbed_submissions": scrubbed, "expired_invitations": expired}


def main() -> None:
    db = SessionLocal()
    try:
        result = run_retention(db)
        print(f"[retention] {result}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
