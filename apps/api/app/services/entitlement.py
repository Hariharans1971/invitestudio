"""Entitlement computation mirror of packages/invitation-core/src/entitlement.ts.

Entitlement end = max(firstPublication + 12 months, finalEventDate + 60 days).
Ordinary edits never extend the 12-month floor; event-date changes recompute (FR-PUB-011).
"""
from datetime import date, timedelta


def _add_months(d: date, months: int) -> date:
    year = d.year + (d.month - 1 + months) // 12
    month = (d.month - 1 + months) % 12 + 1
    day = min(d.day, [31, 29 if year % 4 == 0 and (year % 100 != 0 or year % 400 == 0) else 28,
                      31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1])
    return date(year, month, day)


def compute_entitlement_end(first_published_on: str, final_event_date: str) -> str:
    first = date.fromisoformat(first_published_on)
    final = date.fromisoformat(final_event_date)
    floor = _add_months(first, 12)
    event_term = final + timedelta(days=60)
    return max(floor, event_term).isoformat()


def is_within_event_horizon(event_date: str, today_iso: str, horizon_months: int = 18) -> bool:
    if event_date < today_iso:
        return False
    return event_date <= _add_months(date.fromisoformat(today_iso), horizon_months).isoformat()
