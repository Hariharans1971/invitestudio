# InviteStudio

Living digital invitations for Indian celebrations — Tamil & English, one link,
family RSVP, ₹99 one-time publishing (Razorpay **test mode** in this build).

- **Customer web app** — http://localhost:3000 (marketing, editor, dashboard, guest pages)
- **Design system** — http://localhost:3001 (standalone docs app, never linked from the customer site)
- **API** — http://localhost:8000 (FastAPI modular monolith)

Start here: **[AGENTS.md](AGENTS.md)** (engineering constitution) and
**[PROJECT_STATUS.md](PROJECT_STATUS.md)** (completed/remaining work, commands,
actual test results).

## Quick start

```powershell
pnpm install                                   # JS workspace
cd apps/api && uv sync --extra dev             # Python backend

# Terminal 1: API
cd apps/api
$env:INVITESTUDIO_PAYMENT_PROVIDER="mock"; $env:INVITESTUDIO_OTP_PROVIDER="mock"
uv run uvicorn app.main:app --port 8000

# Terminal 2: Web
pnpm --filter @invitestudio/web dev

# Terminal 3: Design system
pnpm --filter @invitestudio/design-system dev
```

Copy `.env.example` values into your environment as needed. **Never commit secrets.**

## Tests

```powershell
pnpm --filter @invitestudio/invitation-core test  # shared logic unit tests
cd apps/api; uv run pytest                        # backend tests
uv run python tests/e2e_journey.py                # live journey smoke (API running, mock provider)
```

## Stack

Next.js (App Router) · TypeScript strict · Tailwind-based tokens · FastAPI ·
SQLAlchemy · PostgreSQL (SQLite in dev) · ReportLab · Razorpay test mode (mock
provider for credential-free development) · pnpm workspaces · Turborepo · uv.

See `docs/decisions/` for architecture decision records and
`docs/health-check-rules.md` for the shared validation rule table.
