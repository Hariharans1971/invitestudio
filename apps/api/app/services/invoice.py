"""PDF test invoice generation (ReportLab, FR-INV-001..010).

- Always marked "TEST DOCUMENT — NOT A TAX INVOICE".
- No invented GSTIN, statutory addresses or tax computation (CBR-10).
- Tamil rendering: registers Noto Sans Tamil when the font file is present;
  otherwise falls back to Latin with an operational alert (FR-INV-005).
"""
import io
from datetime import datetime, timezone
from pathlib import Path

from reportlab.lib.pagesizes import A5
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas as pdfcanvas

from ..config import get_settings

FONT_DIR = Path(__file__).resolve().parent.parent / "fonts"
FONT_CANDIDATES = [
    FONT_DIR / "MuktaMalar-Regular.ttf",  # static weights render reliably in ReportLab
    FONT_DIR / "NotoSansTamil-Regular.ttf",
]
FONT_BOLD_CANDIDATES = [FONT_DIR / "MuktaMalar-Bold.ttf"]

TEST_BANNER = "TEST DOCUMENT — NOT A TAX INVOICE"


def _register_fonts(styles) -> tuple[bool, object]:
    """Register Tamil font if available. Returns (tamil_ok, font_name)."""
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont

    tamil_ok = False
    for candidate in FONT_CANDIDATES:
        if candidate.exists():
            try:
                pdfmetrics.registerFont(TTFont("IsTamil", str(candidate)))
                for bold in FONT_BOLD_CANDIDATES:
                    if bold.exists():
                        pdfmetrics.registerFont(TTFont("IsTamil-Bold", str(bold)))
                tamil_ok = True
                break
            except Exception:
                continue
    return tamil_ok, styles["Normal"].fontName


def generate_test_invoice_pdf(*, invoice_ref: str, order_ref: str, payment_ref: str,
                              customer_email: str, customer_name: str,
                              invitation_title: str, category: str,
                              amount_paise: int, currency: str,
                              payment_mode: str, issued_at: datetime | None = None,
                              invitation_title_ta: str = "") -> bytes:
    issued_at = issued_at or datetime.now(timezone.utc)
    buf = io.BytesIO()
    c = pdfcanvas.Canvas(buf, pagesize=A5)
    width, height = A5
    styles = getSampleStyleSheet()
    tamil_ok, body_font = _register_fonts(styles)
    if not tamil_ok:
        print("[invoice] WARNING: Tamil font not found; invoice rendered in Latin fallback (FR-INV-005)")

    margin = 14 * mm
    y = height - margin

    # Prominent test banner
    c.setFont("Helvetica-Bold", 11)
    c.setFillColorRGB(0.70, 0.21, 0.17)
    c.drawCentredString(width / 2, y, TEST_BANNER)
    y -= 8 * mm

    c.setFillColorRGB(0.12, 0.10, 0.08)
    c.setFont("Helvetica-Bold", 16)
    c.drawString(margin, y, "InviteStudio")
    c.setFont("Helvetica", 9)
    c.drawString(margin, y - 5 * mm, "Test invoice — demonstrates a test transaction")
    y -= 14 * mm

    rows = [
        ("Test invoice reference", invoice_ref),
        ("Order reference", order_ref),
        ("Payment reference", payment_ref),
        ("Issued", issued_at.strftime("%d %b %Y, %H:%M") + " UTC"),
        ("Billed to", f"{customer_name} ({customer_email})"),
        ("Invitation", invitation_title or "(untitled)"),
    ]
    if tamil_ok and invitation_title_ta:
        rows.append(("Invitation (தமிழ்)", invitation_title_ta))
    rows += [
        ("Category", category),
        ("Product", "Invitation publishing access (one invitation)"),
        ("Quantity", "1"),
        ("Unit price", f"{amount_paise // 100}.{amount_paise % 100:02d}"),
        ("Total", f"{amount_paise // 100}.{amount_paise % 100:02d} {currency}"),
        ("Payment status", "Verified (test mode)"),
        ("Payment mode", payment_mode),
        ("Support", "support@invitestudio.invalid"),
    ]
    c.setFont("Helvetica", 9.5)
    for label, value in rows:
        is_tamil_row = label.endswith("(தமிழ்)")
        if is_tamil_row:
            c.setFont("IsTamil", 9.5)
        else:
            c.setFont("Helvetica-Bold", 9.5)
        c.drawString(margin, y, label)
        if is_tamil_row:
            c.setFont("IsTamil", 9.5)
        else:
            c.setFont("Helvetica", 9.5)
        c.drawString(margin + 52 * mm, y, str(value)[:70])
        y -= 6.5 * mm

    y -= 6 * mm
    c.setFont("Helvetica-Oblique", 8)
    c.drawString(
        margin, y,
        "This document demonstrates a test transaction and has no fiscal or legal standing.",
    )
    c.drawString(margin, y - 4.5 * mm, "No GST registration, tax computation or statutory details are included.")

    c.showPage()
    c.save()
    return buf.getvalue()


def tamil_font_available() -> bool:
    return any(p.exists() for p in FONT_CANDIDATES)
