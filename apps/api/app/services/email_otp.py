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


def send_otp(email: str, code: str) -> None:
    settings = get_settings()
    provider = settings.otp_provider

    if provider == "mock":
        # Dev convenience: code retrievable via GET /api/auth/dev-otp?email=... (mock provider only)
        _last_mock_code[email.lower()] = code
        print(f"[otp:mock] code for {email}: {code}")
        return
    if provider == "resend":
        _send_resend(email, code)
        return
    if provider in ("smtp", "mailpit"):
        _send_smtp(email, code, settings)
        return
    raise RuntimeError(f"Unknown OTP provider: {provider}")


def _send_resend(email: str, code: str) -> None:
    settings = get_settings()
    if not settings.resend_api_key:
        raise RuntimeError("RESEND_API_KEY not configured")
    payload = {
        "from": "InviteStudio <onboarding@invitestudio.invalid>",
        "to": [email],
        "subject": "Your InviteStudio verification code",
        "text": f"Your verification code is {code}. It expires in 10 minutes.",
    }
    req = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps(payload).encode(),
        headers={"Authorization": f"Bearer {settings.resend_api_key}", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        if resp.status >= 300:
            raise RuntimeError("Email provider error")


def _send_smtp(email: str, code: str, settings) -> None:
    """Send OTP via SMTP (works with Resend SMTP, Mailpit, or any SMTP server)."""
    msg = EmailMessage()
    msg["From"] = settings.smtp_from
    msg["To"] = email
    msg["Subject"] = "Your InviteStudio verification code"
    msg.set_content(
        f"Your verification code is {code}.\n"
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
