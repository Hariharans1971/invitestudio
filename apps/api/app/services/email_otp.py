"""OTP email delivery. Provider 'mock' returns the code for local dev ONLY (Q5: real provider in Phase 05)."""
from ..config import get_settings

_last_mock_code: dict[str, str] = {}


def send_otp(email: str, code: str) -> None:
    settings = get_settings()
    if settings.otp_provider == "mock":
        # Dev convenience: code retrievable via GET /api/auth/dev-otp?email=... (mock provider only)
        _last_mock_code[email.lower()] = code
        print(f"[otp:mock] code for {email}: {code}")
        return
    if settings.otp_provider == "resend":
        _send_resend(email, code)
        return
    raise RuntimeError(f"Unknown OTP provider: {settings.otp_provider}")


def _send_resend(email: str, code: str) -> None:
    import json
    import urllib.request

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


def get_mock_code(email: str) -> str | None:
    return _last_mock_code.get(email.lower())
