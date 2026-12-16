# ADR-003: Payment provider interface with mock implementation

Date: 2026-12-16 · Status: accepted

## Context
Founder requires Razorpay TEST MODE only, credentials provided later in a separate
payment prompt. Development and CI must run the full purchase journey without
credentials or network.

## Decision
`apps/api/app/services/payments.py` defines a `PaymentProvider` protocol:
- `MockProvider` (default, `INVITESTUDIO_PAYMENT_PROVIDER=mock`): simulates checkout
  outcomes; settlement path is identical to production (server order → verification
  → idempotent entitlement → invoice).
- `RazorpayProvider`: server-side order creation, checkout-signature verification,
  webhook-signature verification, reconciliation. Optional `razorpay` dependency.

Settlement (`_settle`) is provider-agnostic and idempotent on `provider_event_id`
(FR-PMV-009). Browser success callbacks are never authoritative (FR-PMV-002).

## Consequences
- Full journey demonstrable today; swapping in real test keys is configuration only.
- Razorpay-specific behaviours remain on the Phase 03C §14 verification checklist
  (V1–V9) to confirm against official docs before real test-mode use.
