# AGENTS.md — InviteStudio engineering constitution

Read this first. It survives session limits; keep it current.

## What this project is

InviteStudio: software-only interactive digital invitation creation, publishing and
guest RSVP platform. India-first (Tamil Nadu), Tamil + English content. Four event
categories (wedding, engagement, birthday, housewarming), five seeded templates.
₹99 Razorpay **TEST MODE** per published invitation. No subscriptions, no physical
fulfilment, no live payments in this build.

## Repository map

```
apps/
  web/              Next.js customer app (marketing, editor, dashboard, guest pages) — port 3000
  design-system/    Standalone design system docs app — port 3001, NEVER linked from customer nav
  api/              FastAPI modular monolith (Python, uv) — port 8000
packages/
  tokens/           Design tokens (JSON + TS + CSS variables) — single source of truth
  ui/               Shared React primitives (Button, Field, Input, Badge, Card)
  invitation-core/  Template-independent content document, health check rules,
                    RSVP headcount math, entitlement math, template-switch logic (TS)
docs/
  health-check-rules.md   Shared HC-01..17 rule table (TS + Python must match)
  decisions/              ADRs
PROJECT_STATUS.md   Completed/remaining work + commands. Update after every milestone.
```

## Commands

```powershell
# JS workspace (from repo root)
pnpm install
pnpm turbo run typecheck test build     # gates

# invitation-core unit tests only
pnpm --filter @invitestudio/invitation-core test

# API (from apps/api)
uv sync --extra dev
uv run pytest                            # backend tests
uv run uvicorn app.main:app --reload --port 8000

# Run the product locally (three terminals)
# 1) API:   cd apps/api; uv run uvicorn app.main:app --port 8000
# 2) Web:   pnpm --filter @invitestudio/web dev        (http://localhost:3000)
# 3) DS:    pnpm --filter @invitestudio/design-system dev  (http://localhost:3001)
```

The web app rewrites `/api/*` to `NEXT_PUBLIC_API_BASE_URL` (default http://localhost:8000),
so browser calls are same-origin.

## Non-negotiable rules

1. **No secrets in git.** Env vars only (see `.env.example`). Razorpay keys are
   TEST MODE only and server-side only. The CI job greps for leaked key patterns.
2. **Requirement IDs are sacred.** FR-/HC-/AS-/CBR-/F-/NFR- IDs from Phases 02/03A/03B/03C
   appear in code comments and test names. Never renumber.
3. **Server is authoritative.** Price, health-check publish gate, RSVP validation and
   payment verification all live server-side. Client checks are UX only.
4. **One entitlement per purchase; one logical invoice per entitlement.** Idempotency
   keys on provider event ids (FR-PMV-009). Paid-unpublished must never require a
   second payment (FR-PAY-006).
5. **No pending-guest counts anywhere** — a shared link cannot identify non-responding
   guests (Phase 03C C4/C5). Cross-device duplicate flags are best-effort warnings only.
6. **Guest pages stay light.** No Three.js/heavy 3D on guest routes; CSS/Motion only;
   Lighthouse mobile ≥ 90; `prefers-reduced-motion` honoured; text-first mode exists.
7. **Tamil is first-class.** No English-only validation anywhere; bilingual fields
   everywhere; Tamil fonts loaded with swap; health check measures Tamil overflow.
8. **Drafts never silently overwrite.** Local autosave + explicit conflict resolution
   (FR-DRAFT-005/006). Cloud save only when authenticated.
9. **Handwritten files < 1,000 lines.** Split before growing past that.
10. **Tests are evidence.** Never claim a phase complete without running the suite.
    Record actual results in PROJECT_STATUS.md.

## Current working decisions (founder-confirmed)

- Differentiators: Invitation Health Check, Smart Template Switching, Family RSVP.
- Auth: email + password (PBKDF2-HMAC-SHA256 hashes, signed-cookie sessions).
  Signup logs the user straight in. The OTP service/model remain for future
  transactional email (invites, reminders) — not used for login.
- Auth gating: browse/customize/preview/health-check free and anonymous; auth required
  for cloud save, checkout, publishing, dashboard.
- Pricing: ₹99 (9900 paise) configurable server-side; duplicates need their own payment.
- Entitlement: max(12 months from first publication, final event + 60 days);
  events schedulable up to 18 months ahead.
- RSVP deadline default: final ceremony end (host-editable, cannot exceed it).
- Password-protected invitations: 8–64 chars, letters/numbers/symbols (secondary MVP).
- Overnights: explicit "Ends next day" checkbox.
- Guest data: identifiable RSVP info deleted 90 days after final event or earlier on request.
- Branding: subtle "Made with InviteStudio" footer on guest pages. No watermark on previews.
- Design direction: "Kolam & Ink" (paper/ink/terracotta). Final fonts/palettes confirmed
  in the design phase; three original visual directions still to be explored there.

## Deferred (do NOT build in MVP)

AI wording, LangChain, automated reminders, individual guest links, per-guest ceremony
visibility, background music, guest galleries, memory pages, custom domains, freeform
canvas editor, subscriptions, live payments, marketplace, seating, enterprise admin,
microservices.

## Workflow per change

1. Branch off `main` (feature branch), keep commits focused.
2. Implement with requirement IDs referenced in comments/tests.
3. Run gates: `pnpm turbo run typecheck test build` + `uv run pytest`.
4. Update PROJECT_STATUS.md (done / remaining / how to run).
5. Non-trivial changes get an independent review pass against the requirement text.
