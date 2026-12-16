# PROJECT_STATUS — InviteStudio

Last updated: 2026-12-16 (build session 1)

## Completed (with evidence)

### MS-1 Monorepo foundation ✅
- pnpm workspaces + Turborepo; apps (web, design-system, api) + packages (tokens, invitation-core, ui).
- `.env.example`, `docker-compose.yml` (postgres + mailpit), GitHub Actions CI (typecheck/test/build + secret-scan grep).
- Evidence: `pnpm install` clean; both Next apps build.

### MS-2/3 Shared packages ✅
- `packages/tokens`: tokens.json + TS + CSS-variable bridge (Kolam & Ink direction).
- `packages/ui`: Button, Field, Input, Textarea, Select, Badge, Card + reduced-motion global CSS.
- `packages/invitation-core`: content document schema, HC rules, RSVP headcount math,
  entitlement math, template-switch logic.
- Evidence: **28/28 vitest tests pass** (`pnpm --filter @invitestudio/invitation-core test`).

### MS-4/6 Backend (FastAPI modular monolith) ✅
- Auth: email OTP (mock provider dev), signed-cookie sessions, owner-scoped access.
- Invitations: drafts, content updates, duplication, delete, publish/unpublish,
  health-check endpoint, template switch (+preview), entitlement computation.
- Media: magic-byte validation, re-encode, private local storage, capability URLs.
- Commerce: server-side orders (₹99/9900 paise snapshot), mock + Razorpay provider
  interface, idempotent settlement (unique provider_event_id), one entitlement per
  purchase, paid-unpublished recovery without second payment.
- Invoices: ReportLab PDF, "TEST DOCUMENT — NOT A TAX INVOICE" banner, Tamil font
  (Mukta Malar) registered, generation failure never blocks payment/publish.
- Guest: public invitation (password gate, inactive/expired states), family RSVP
  (per-ceremony counts ≤12), token-scoped edit, deadline rules, report link.
- Dashboard: responses, per-ceremony headcounts (NO pending metric), CSV export,
  orders/invoices. Admin: orders, audit log, reports/takedown (least privilege).
- Alembic configured (dev uses create_all; migration discipline documented in AGENTS.md).
- Evidence: **28/28 pytest tests pass** (`cd apps/api; uv run pytest`).

### MS-5/7/8/9 Frontend ✅ (first pass)
- Marketing: landing (CSS-3D envelope hero, scroll-reveal storytelling), templates
  catalogue + details, pricing, how-it-works, faq, support, legal.
- Auth: two-step OTP (email → code) with resend/different-email paths.
- Editor: category/template picker, Details/Schedule/Venues/Photos/Design panels,
  bilingual fields, live mobile+desktop+language preview, local autosave, cloud save,
  health-check panel with jump-to-field, template-switch modal with preservation
  warnings, publish → checkout flow.
- Checkout: ₹99 summary, TEST MODE banner, mock pay → verify (retry loop) → publish
  → success with WhatsApp share + invoice link; paid-unpublished recovery state.
- Dashboard: invitations list with status filters, details page (share, headcounts,
  responses, duplicate flags, CSV), orders + invoice download/regenerate, settings.
- Guest: invitation page (opening moment, language toggle, text-first mode, schedule,
  maps, countdown, footer branding), RSVP form (individual/family, per-ceremony
  counts, attending-all), confirmation with token edit link, token edit page.
- Design system app: standalone (port 3001), own navigation, 8 documentation pages.
- Evidence: `pnpm --filter @invitestudio/web build` ✅ (19 routes),
  `pnpm --filter @invitestudio/design-system build` ✅, typechecks ✅.

### Live end-to-end journey ✅
- `apps/api/tests/e2e_journey.py` against running API: **24/24 checks passed**
  (OTP → create → content → health → order ₹99 → mock pay → verify → invoice →
  publish → guest view → family RSVP 4/3/2 → dashboard headcounts → CSV → token
  edit → venue edit stable link → authz denials).
- Web pages smoke-tested over HTTP: `/`, `/templates`, `/pricing`, `/faq`, `/legal`,
  `/i/<slug>`, `/i/<slug>/rsvp` all 200.

## Remaining work

1. **Playwright E2E** (desktop+mobile projects, axe-core, visual regression) — not yet installed.
2. **Lighthouse/perf gates** for guest + landing routes ( budgets in CI ).
3. **OG image generation** for WhatsApp link previews (FR-SHARE-001/FR-PUB-010) — currently link-only share text.
4. **Real Razorpay test-mode integration run** — provider adapter exists; needs founder-supplied TEST keys + V1–V9 doc verification (Phase 03C §14). Mock provider covers the journey meanwhile.
5. **Alembic initial migration** generated from models (dev currently create_all).
6. **Retention job** (90-day RSVP PII deletion) — policy implemented as documented rule; scheduled job not yet wired.
7. **Account deletion flow** end-to-end (UI records request; backend endpoint pending).
8. **Undo/redo in editor** (session-level content undo) — planned, not built.
9. **Three-visual-direction design exploration** (design phase) before final identity lock.
10. **Admin UI polish** (current admin is API-level; minimal web UI pending).

## How to run

```powershell
# Terminal 1 — API (http://localhost:8000)
cd apps/api
uv sync --extra dev
$env:INVITESTUDIO_PAYMENT_PROVIDER="mock"; $env:INVITESTUDIO_OTP_PROVIDER="mock"
uv run uvicorn app.main:app --port 8000

# Terminal 2 — Web (http://localhost:3000)
pnpm install
pnpm --filter @invitestudio/web dev

# Terminal 3 — Design system (http://localhost:3001)
pnpm --filter @invitestudio/design-system dev

# Tests
pnpm --filter @invitestudio/invitation-core test   # 28 unit tests
cd apps/api; uv run pytest                          # 28 API tests
uv run python tests/e2e_journey.py                  # live journey (API must run; mock provider)
```

Dev OTP: with `INVITESTUDIO_OTP_PROVIDER=mock`, fetch the code from
`GET /api/auth/dev-otp?email=...` (dev only; never enabled with a real provider).

## Test results (actual, this session)

| Suite | Result |
|---|---|
| invitation-core (vitest) | 28/28 pass |
| API (pytest) | 28/28 pass |
| Live E2E journey script | 24/24 pass |
| web typecheck / build | pass / 19 routes |
| design-system typecheck / build | pass / 8 pages |
| Web page smoke (HTTP) | 7/7 routes 200 |
