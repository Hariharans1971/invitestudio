"""Payment provider interface + mock provider (dev/tests) + Razorpay adapter (test mode).

Razorpay behaviour verified against official documentation on 2026-12-17:
- Orders API: POST https://api.razorpay.com/v1/orders with Basic auth (key_id:key_secret);
  amount in currency subunits; the returned order_id MUST be passed to Checkout.
  https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps
- Checkout handler returns razorpay_payment_id / razorpay_order_id / razorpay_signature.
- Payment signature (mandatory, server-side): HMAC-SHA256 hex digest of
  f"{order_id}|{razorpay_payment_id}" keyed with key_secret, where order_id is the
  SERVER-stored order; compared in constant time. A failed check must reject the order.
- Webhooks: signature in X-Razorpay-Signature = HMAC-SHA256 hex of the RAW request body
  keyed with the webhook secret; dedupe on x-razorpay-event-id; non-2xx is retried ~24h.
  https://razorpay.com/docs/webhooks
- Settle only on `captured`; authorized-but-uncaptured stays pending (auto-refund risk).

No provider SDK is required: the adapter calls the documented REST API over HTTPS, so
automated tests run against MockProvider with identical verification logic.
"""
import base64
import hashlib
import hmac
import json
import urllib.error
import urllib.request
from typing import Protocol

from sqlalchemy.orm import Session

from ..config import get_settings
from ..models import Order

RAZORPAY_API_BASE = "https://api.razorpay.com"

# Razorpay requires a minimum order amount of 100 paise (₹1.00). The product price
# is server-owned (INVITESTUDIO_PRICE_PAISE, default 9900), so this is a
# defense-in-depth guard against misconfiguration — not user input.
MIN_ORDER_AMOUNT_PAISE = 100


class PaymentProviderError(RuntimeError):
    """Raised when the payment provider call fails (network, 5xx, bad response).

    Messages are sanitized for safe surfacing/auditing: they never contain
    credentials. Routers map this to a clean 502 instead of an opaque 500.
    """


class ProviderAuthError(PaymentProviderError):
    """Provider rejected our API credentials (Razorpay 401/403) — server-side
    configuration problem. Distinct so routers can audit it separately."""


def checkout_signature(order_id: str, payment_id: str, secret: str) -> str:
    """HMAC-SHA256 hex of `order_id|payment_id` — the documented payment-signature scheme."""
    return hmac.new(secret.encode(), f"{order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()


class PaymentProvider(Protocol):
    name: str

    def create_order(self, db: Session, order: Order) -> dict:
        """Return provider order details for checkout (key id, provider order id)."""

    def verify_checkout_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        """Verify the checkout handler signature server-side (FR-PMV-003)."""

    def verify_webhook_signature(self, body: bytes, signature: str) -> bool:
        """Verify webhook signature over the raw body (FR-PMV-004)."""

    def fetch_payment_status(self, provider_order_id: str, provider_payment_id: str) -> dict:
        """Reconciliation query (FR-PMV-005). Returns {status, amount, currency, captured}."""


class MockProvider:
    """Simulates Razorpay test checkout locally. No credentials needed.

    The web checkout page posts to /api/commerce/mock-pay with an outcome;
    this provider then reports that outcome during verification/reconciliation.
    Signatures use the documented HMAC scheme keyed with INVITESTUDIO_SECRET so the
    /confirm endpoint's verification path is exercised identically to Razorpay mode.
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
        expected = checkout_signature(order_id, payment_id, get_settings().secret)
        return hmac.compare_digest(expected, signature or "")

    def verify_webhook_signature(self, body: bytes, signature: str) -> bool:
        return bool(signature)

    def fetch_payment_status(self, provider_order_id: str, provider_payment_id: str) -> dict:
        outcome = self._outcomes.get(provider_order_id, "pending")
        if outcome == "success":
            return {"status": "captured", "captured": True, "provider_payment_id": provider_payment_id or "pay_mock",
                    "amount": 9900, "currency": "INR"}
        if outcome == "failure":
            return {"status": "failed", "captured": False}
        return {"status": "pending", "captured": False}


class RazorpayProvider:
    """Razorpay Standard Checkout adapter — TEST MODE only, documented REST API, no SDK.

    Keys come from server-side env only (INVITESTUDIO_RAZORPAY_*). The key secret and
    webhook secret are never returned to any client.
    """

    name = "razorpay"

    def __init__(self) -> None:
        settings = get_settings()
        if not settings.razorpay_key_id or not settings.razorpay_key_secret:
            # ProviderAuthError so routers surface a clean 502 (configuration issue)
            # instead of an opaque 500. Never includes key material in the message.
            raise ProviderAuthError(
                "Razorpay keys not configured (set INVITESTUDIO_RAZORPAY_KEY_ID / "
                "INVITESTUDIO_RAZORPAY_KEY_SECRET server-side only)"
            )
        self.settings = settings

    def _request(self, method: str, path: str, payload: dict | None = None) -> dict:
        auth = base64.b64encode(
            f"{self.settings.razorpay_key_id}:{self.settings.razorpay_key_secret}".encode()
        ).decode()
        data = json.dumps(payload).encode() if payload is not None else None
        req = urllib.request.Request(
            RAZORPAY_API_BASE + path,
            data=data,
            method=method,
            headers={"Content-Type": "application/json", "Authorization": f"Basic {auth}"},
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                return json.loads(resp.read().decode())
        except urllib.error.HTTPError as exc:  # provider error bodies carry no secrets
            try:
                detail = json.loads(exc.read().decode()).get("error", {}).get("description", "")
            except Exception:
                detail = ""
            message = f"Razorpay API {method} {path} failed ({exc.code}): {detail}"
            if exc.code in (401, 403):
                raise ProviderAuthError(message) from exc
            raise PaymentProviderError(message) from exc
        except urllib.error.URLError as exc:  # network/DNS/timeout — no response body
            raise PaymentProviderError(f"Razorpay API {method} {path} unreachable: {exc.reason}") from exc

    def create_order(self, db: Session, order: Order) -> dict:
        # Provider minimum (Razorpay: 100 paise). Server-owned price misconfiguration
        # must fail loudly here rather than as an opaque provider error downstream.
        if order.amount_paise < MIN_ORDER_AMOUNT_PAISE:
            raise PaymentProviderError(
                f"Order amount {order.amount_paise} paise is below the provider minimum "
                f"({MIN_ORDER_AMOUNT_PAISE} paise); check INVITESTUDIO_PRICE_PAISE"
            )
        if order.provider_order_id and order.provider == self.name:
            return {
                "provider_order_id": order.provider_order_id,
                "key_id": self.settings.razorpay_key_id,
                "amount_paise": order.amount_paise,
                "currency": order.currency,
            }
        resp = self._request(
            "POST",
            "/v1/orders",
            {
                "amount": order.amount_paise,  # subunits; server-owned snapshot (CBR-01)
                "currency": order.currency,
                "receipt": order.reference,
                "payment_capture": True,
                "notes": {"internal_order_id": order.id},
            },
        )
        provider_order_id = resp["id"]
        order.provider_order_id = provider_order_id
        db.commit()
        return {
            "provider_order_id": provider_order_id,
            "key_id": self.settings.razorpay_key_id,  # public by design (Checkout key)
            "amount_paise": order.amount_paise,
            "currency": order.currency,
        }

    def verify_checkout_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        expected = checkout_signature(order_id, payment_id, self.settings.razorpay_key_secret)
        return hmac.compare_digest(expected, signature or "")

    def verify_webhook_signature(self, body: bytes, signature: str) -> bool:
        secret = self.settings.razorpay_webhook_secret
        if not secret or not signature:
            return False
        expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, signature)

    def fetch_payment_status(self, provider_order_id: str, provider_payment_id: str) -> dict:
        if not provider_payment_id:
            if not provider_order_id:
                return {"status": "unknown", "captured": False}
            try:
                resp = self._request("GET", f"/v1/orders/{provider_order_id}/payments")
                items = resp.get("items") or []
                captured_item = next(
                    (p for p in items if p.get("status") == "captured" and p.get("captured")),
                    items[0] if items else None,
                )
                if captured_item:
                    return {
                        "status": captured_item.get("status"),
                        "captured": bool(captured_item.get("captured")),
                        "amount": captured_item.get("amount"),
                        "currency": captured_item.get("currency"),
                        "provider_payment_id": captured_item.get("id"),
                    }
                return {"status": "unknown", "captured": False}
            except RuntimeError:
                return {"status": "unknown", "captured": False}
        try:
            resp = self._request("GET", f"/v1/payments/{provider_payment_id}")
            return {
                "status": resp.get("status"),
                "captured": bool(resp.get("captured")),
                "amount": resp.get("amount"),
                "currency": resp.get("currency"),
                "provider_payment_id": resp.get("id"),
            }
        except RuntimeError:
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
