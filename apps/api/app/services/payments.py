"""Payment provider interface + mock provider (dev/tests) + Razorpay adapter (test mode).

Provider behaviour is NEVER invented: the Razorpay adapter below follows the documented
Standard Checkout flow (server order -> checkout -> signature verification -> webhook),
but every provider-specific detail is on the Phase 03C §14 verification checklist and
must be re-verified against official Razorpay docs before live use.
"""
import hashlib
import hmac
from typing import Protocol

from sqlalchemy.orm import Session

from ..config import get_settings
from ..models import Order


class PaymentProvider(Protocol):
    name: str

    def create_order(self, db: Session, order: Order) -> dict:
        """Return provider order details for checkout (key id, provider order id)."""

    def verify_checkout_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        """Verify the checkout handler signature server-side (FR-PMV-003)."""

    def verify_webhook_signature(self, body: bytes, signature: str) -> bool:
        """Verify webhook signature (FR-PMV-004)."""

    def fetch_payment_status(self, provider_order_id: str, provider_payment_id: str) -> dict:
        """Reconciliation query (FR-PMV-005). Returns {status, amount, currency, captured}."""


class MockProvider:
    """Simulates Razorpay test checkout locally. No credentials needed.

    The web checkout page posts to /api/commerce/mock-pay with an outcome;
    this provider then reports that outcome during verification/reconciliation.
    """

    name = "mock"

    def __init__(self) -> None:
        self._outcomes: dict[str, str] = {}  # provider_order_id -> simulated outcome

    def simulate(self, provider_order_id: str, outcome: str) -> None:
        if outcome not in {"success", "failure", "pending"}:
            raise ValueError("Unknown simulated outcome")
        self._outcomes[provider_order_id] = outcome

    def create_order(self, db: Session, order: Order) -> dict:
        provider_order_id = f"order_mock_{order.id}"
        order.provider_order_id = provider_order_id
        db.commit()
        return {"provider_order_id": provider_order_id, "key_id": "mock_test_key", "amount_paise": order.amount_paise, "currency": order.currency}

    def verify_checkout_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        # Mock: signature is a deterministic token issued by simulate(); real verification
        # happens in verify_and_settle via the simulated outcome + provider status.
        return bool(signature)

    def verify_webhook_signature(self, body: bytes, signature: str) -> bool:
        return bool(signature)

    def fetch_payment_status(self, provider_order_id: str, provider_payment_id: str) -> dict:
        outcome = self._outcomes.get(provider_order_id, "pending")
        if outcome == "success":
            return {"status": "captured", "captured": True, "provider_payment_id": provider_payment_id or "pay_mock"}
        if outcome == "failure":
            return {"status": "failed", "captured": False}
        return {"status": "pending", "captured": False}


class RazorpayProvider:
    """Razorpay Standard Checkout adapter — TEST MODE only.

    Requires `razorpay` package (optional dependency) and server-side keys via env.
    Signature algorithms follow Razorpay's documented scheme; details flagged for
    verification against current official docs (Phase 03C §14 V1-V9).
    """

    name = "razorpay"

    def __init__(self) -> None:
        settings = get_settings()
        if not settings.razorpay_key_id or not settings.razorpay_key_secret:
            raise RuntimeError("Razorpay test keys not configured (server-side env only)")
        try:
            import razorpay  # noqa: F401
        except ImportError as exc:  # pragma: no cover
            raise RuntimeError("razorpay package not installed (pip install .[razorpay])") from exc
        self._client_cache: object | None = None
        self.settings = settings

    @property
    def client(self):
        if self._client_cache is None:
            import razorpay

            self._client_cache = razorpay.Client(
                auth=(self.settings.razorpay_key_id, self.settings.razorpay_key_secret)
            )
        return self._client_cache

    def create_order(self, db: Session, order: Order) -> dict:
        resp = self.client.order_create(  # type: ignore[attr-defined]
            {"amount": order.amount_paise, "currency": order.currency, "receipt": order.reference}
        )
        provider_order_id = resp["id"]
        order.provider_order_id = provider_order_id
        db.commit()
        return {
            "provider_order_id": provider_order_id,
            "key_id": self.settings.razorpay_key_id,
            "amount_paise": order.amount_paise,
            "currency": order.currency,
        }

    def verify_checkout_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        try:
            self.client.utility_verify_payment_signature(  # type: ignore[attr-defined]
                {
                    "razorpay_order_id": order_id,
                    "razorpay_payment_id": payment_id,
                    "razorpay_signature": signature,
                }
            )
            return True
        except Exception:
            return False

    def verify_webhook_signature(self, body: bytes, signature: str) -> bool:
        secret = self.settings.razorpay_webhook_secret
        if not secret:
            return False
        expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, signature)

    def fetch_payment_status(self, provider_order_id: str, provider_payment_id: str) -> dict:
        try:
            payment = self.client.payment.fetch(provider_payment_id)  # type: ignore[attr-defined]
            return {
                "status": payment.get("status"),
                "captured": payment.get("captured", False),
                "amount": payment.get("amount"),
                "currency": payment.get("currency"),
            }
        except Exception:
            return {"status": "unknown", "captured": False}


_mock_provider: MockProvider | None = None


def get_provider() -> PaymentProvider:
    global _mock_provider
    settings = get_settings()
    if settings.payment_provider == "mock":
        if _mock_provider is None:
            _mock_provider = MockProvider()
        return _mock_provider
    if settings.payment_provider == "razorpay":
        return RazorpayProvider()
    raise RuntimeError(f"Unknown payment provider: {settings.payment_provider}")


def get_mock_provider() -> MockProvider | None:
    provider = get_provider()
    return provider if isinstance(provider, MockProvider) else None
