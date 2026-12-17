"""OTP email delivery.

Providers:
- mock: code retrievable via GET /api/auth/dev-otp?email=... (local dev ONLY)
- resend: transactional email via Resend API
- smtp: generic SMTP (configure host/port/credentials via env)
- mailpit: local Mailpit SMTP (default localhost:1025) for development

Never expose OTPs in production responses or logs. The mock provider prints
the code to stdout only for local development; it is gated behind
otp_provider=mock and the dev-otp endpoint returns 404 with any real provider.
"""
import json
import smtplib
import ssl
import urllib.request
from email.message import EmailMessage

from ..config import get_settings

_last_mock_code: dict[str, str] = {}


def send_otp(
    email: str,
    code: str,
    subject: str = "Your InviteStudio verification code",
    purpose_line: str = "Your verification code is",
) -> None:
    settings = get_settings()
    provider = settings.otp_provider

    if provider == "mock":
        # Dev convenience: code retrievable via GET /api/auth/dev-otp?email=... (mock provider only)
        _last_mock_code[email.lower()] = code
        print(f"[otp:mock] code for {email}: {code}")
        return
    if provider == "resend":
        _send_resend(email, code, subject=subject, purpose_line=purpose_line)
        return
    if provider in ("smtp", "mailpit"):
        _send_smtp(email, code, settings, subject=subject, purpose_line=purpose_line)
        return
    raise RuntimeError(f"Unknown OTP provider: {provider}")


def send_password_reset(email: str, code: str) -> None:
    send_otp(
        email,
        code,
        subject="Reset your InviteStudio password",
        purpose_line="Your password reset code is",
    )


def _send_resend(email: str, code: str, *, subject: str, purpose_line: str) -> None:
    settings = get_settings()
    if not settings.resend_api_key:
        raise RuntimeError("RESEND_API_KEY not configured")
    payload = {
        "from": settings.smtp_from,
        "to": [email],
        "subject": subject,
        "text": f"{purpose_line} {code}. It expires in {settings.otp_ttl_seconds // 60} minutes.",
    }
    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps(payload).encode(),
        headers={"Authorization": f"Bearer {settings.resend_api_key}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        if resp.status >= 300:
            raise RuntimeError("Email provider error")


def _send_smtp(email: str, code: str, settings, *, subject: str, purpose_line: str) -> None:
    """Send OTP via SMTP (works with Resend SMTP, Mailpit, or any SMTP server)."""
    msg = EmailMessage()
    msg["From"] = settings.smtp_from
    msg["To"] = email
    msg["Subject"] = subject
    msg.set_content(
        f"{purpose_line} {code}.\n"
        f"It expires in {settings.otp_ttl_seconds // 60} minutes.\n"
        f"If you didn't request this, you can safely ignore this email."
    )

    context = ssl.create_default_context() if settings.smtp_use_tls else None

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
        if settings.smtp_use_tls:
            server.starttls(context=context)
        if settings.smtp_user and settings.smtp_password:
            server.login(settings.smtp_user, settings.smtp_password)
        server.send_message(msg)


def get_mock_code(email: str) -> str | None:
    return _last_mock_code.get(email.lower())
