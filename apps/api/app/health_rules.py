"""Server-side deterministic health check (authoritative publish gate, FR-HC-013).

Mirrors packages/invitation-core/src/health.ts. The rule table in
docs/health-check-rules.md is the shared source of truth; both implementations
are covered by tests against the same cases.
"""
import re
from datetime import date, datetime, time, timedelta, timezone

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

MAX_CEREMONIES = 6
MAX_PHOTOS = 3


def _is_blank(value: str | None) -> bool:
    return not (value or "").strip()


def _minutes(t: str) -> int:
    h, m = t.split(":")
    return int(h) * 60 + int(m)


def _day_minutes(date_iso: str, t: str) -> int:
    y, mo, d = (int(x) for x in date_iso.split("-"))
    base = date(y, mo, d).toordinal() * 24 * 60
    return base + _minutes(t)


def run_health_check(content: dict, today: date | None = None) -> dict:
    today = today or datetime.now(timezone.utc).date()
    today_iso = today.isoformat()
    issues: list[dict] = []

    def add(rule_id: str, severity: str, message: str, field_path: str) -> None:
        issues.append({"ruleId": rule_id, "severity": severity, "message": message, "fieldPath": field_path})

    langs = content.get("languages") or ["en"]

    names = content.get("names") or {}
    if all(_is_blank(names.get(lang)) for lang in langs):
        add("HC-01", "blocking", "Add the names being celebrated", "names")

    title = content.get("title") or ""
    if len(title.strip()) < 3:
        add("HC-02", "blocking", "Add a short title (3-100 characters)", "title")

    ceremonies = content.get("ceremonies") or []
    if len(ceremonies) == 0:
        add("HC-16", "blocking", "Add at least one ceremony", "ceremonies")
    if len(ceremonies) > MAX_CEREMONIES:
        add("HC-16", "blocking", f"A maximum of {MAX_CEREMONIES} ceremonies is allowed", "ceremonies")

    venues = {v.get("id"): v for v in (content.get("venues") or [])}

    for i, cer in enumerate(ceremonies):
        base = f"ceremonies[{i}]"
        cer_name = cer.get("name") or {}
        if all(_is_blank(cer_name.get(lang)) for lang in langs):
            add("HC-01", "blocking", "Name this ceremony (e.g., Muhurtham)", f"{base}.name")
        cer_date = cer.get("date") or ""
        if not DATE_RE.match(cer_date):
            add("HC-03", "blocking", "This ceremony is missing a date", f"{base}.date")
        elif cer_date < today_iso:
            add("HC-05", "blocking", "Ceremony date is in the past", f"{base}.date")
        else:
            y, mo, d = (int(x) for x in cer_date.split("-"))
            if (date(y, mo, d) - today).days > 548:
                add("HC-17", "warning", "Ceremony date is more than 18 months ahead", f"{base}.date")
        start = cer.get("startTime") or ""
        end = cer.get("endTime") or ""
        if not TIME_RE.match(start) or not TIME_RE.match(end):
            add("HC-03", "blocking", "This ceremony is missing a start or end time", f"{base}.startTime")
        elif not cer.get("endsNextDay") and _minutes(end) <= _minutes(start):
            add("HC-06", "blocking", "End time must be after start time, or mark 'Ends next day'", f"{base}.endTime")

        venue_id = cer.get("venueId")
        if not venue_id:
            add("HC-04", "blocking", "This ceremony has no venue", f"{base}.venueId")
        else:
            venue = venues.get(venue_id)
            if venue is None:
                add("HC-04", "blocking", "This ceremony references a missing venue", f"{base}.venueId")
            else:
                vname = venue.get("name") or {}
                if all(_is_blank(vname.get(lang)) for lang in langs):
                    add("HC-04", "blocking", "Venue name is missing", f"venues.find(id={venue_id}).name")
                if _is_blank(venue.get("address")):
                    add("HC-04", "blocking", "Venue address is missing", f"venues.find(id={venue_id}).address")
                map_link = (venue.get("mapLink") or "").strip()
                if not map_link:
                    add("HC-08", "warning", "Add a Google Maps link for this venue", f"venues.find(id={venue_id}).mapLink")
                elif not re.match(r"^https?://", map_link, re.IGNORECASE):
                    add("HC-08", "warning", "Map link should start with https://", f"venues.find(id={venue_id}).mapLink")

    # HC-07 overlaps (warning only)
    valid = [
        c for c in ceremonies
        if DATE_RE.match(c.get("date") or "") and TIME_RE.match(c.get("startTime") or "") and TIME_RE.match(c.get("endTime") or "")
    ]
    valid.sort(key=lambda c: _day_minutes(c["date"], c["startTime"]))
    for i in range(len(valid) - 1):
        a, b = valid[i], valid[i + 1]
        a_end = _day_minutes(a["date"], a["endTime"]) + (24 * 60 if a.get("endsNextDay") else 0)
        if _day_minutes(b["date"], b["startTime"]) < a_end:
            name_a = (a.get("name") or {}).get("en") or (a.get("name") or {}).get("ta") or "Ceremony"
            name_b = (b.get("name") or {}).get("en") or (b.get("name") or {}).get("ta") or "Ceremony"
            add("HC-07", "warning", f"{name_a.strip()} overlaps {name_b.strip()}", f"ceremonies[{i}]")

    photos = content.get("photos") or []
    if len(photos) > MAX_PHOTOS:
        add("HC-12", "blocking", f"A maximum of {MAX_PHOTOS} photographs is allowed", "photos")
    for i, photo in enumerate(photos):
        w, h = photo.get("widthPx") or 0, photo.get("heightPx") or 0
        if w > 8000 or w * h > 40_000_000:
            add("HC-13", "warning", "Photo is very large; it may load slowly on mobile", f"photos[{i}]")

    # HC-09 bilingual missing translations + HC-10 long names
    def _check_bilingual(text_obj: dict, path: str) -> None:
        if len(langs) <= 1:
            return
        for lang in langs:
            other = "ta" if lang == "en" else "en"
            if _is_blank(text_obj.get(lang)) and not _is_blank(text_obj.get(other)):
                label = "English" if lang == "en" else "Tamil"
                add("HC-09", "warning", f"{label} text is empty at {path}", path)

    _check_bilingual(names, "names")
    for i, cer in enumerate(ceremonies):
        _check_bilingual(cer.get("name") or {}, f"ceremonies[{i}].name")
    for vid, venue in venues.items():
        _check_bilingual(venue.get("name") or {}, f"venues.find(id={vid}).name")

    if len((names.get("en") or "").strip()) > 64 or len((names.get("ta") or "").strip()) > 64:
        add("HC-10", "suggestion", "Long names may wrap across multiple lines on 320px phones", "names")

    if content.get("wishesEnabled") and len(ceremonies) == 0:
        add("HC-14", "suggestion", "'Wishes' section is empty", "wishesEnabled")

    blocking = sum(1 for i in issues if i["severity"] == "blocking")
    warnings = sum(1 for i in issues if i["severity"] == "warning")
    suggestions = sum(1 for i in issues if i["severity"] == "suggestion")
    return {
        "issues": issues,
        "blockingCount": blocking,
        "warningCount": warnings,
        "suggestionCount": suggestions,
        "publishEligible": blocking == 0,
    }
