# apps/api — backend instructions

FastAPI modular monolith. Port 8000. Single deployment; feature modules are
import boundaries, not services.

- Read the repo-root `AGENTS.md` first; it governs everything.
- Server is authoritative: price snapshots, publish gate (health check),
  RSVP validation, payment verification. Client checks are UX only.
- Idempotency everywhere money moves: settlement keyed on
  `provider_event_id`; unique entitlement per (owner, invitation);
  one logical invoice per entitlement (versioned on regenerate).
- Paid-unpublished must be recoverable without a second payment (FR-PAY-006).
- Never expose: pending-guest counts, other guests' submissions, dev OTP
  outside `INVITESTUDIO_OTP_PROVIDER=mock`.
- Schema changes ship with an Alembic migration (`migrations/versions/`).
- Tests: `uv run pytest` from `apps/api`. Add negative-path tests with every
  new endpoint (authz denial, invalid token, amount mismatch).
- Live E2E journey: `uv run python tests/e2e_journey.py` against a running
  server with the mock provider.
