# PROJECT_STATUS — InviteStudio

Last updated 2026-12-24. See the Palace comparison at the end for current scope and verification.

## 2026-12-21 - One published invitation for card and video

- Guest links offer card-first or video-first presentation using the same slug and existing access checks. The host selection controls QR, copy, WhatsApp and preview together.
- Downloads are separate static files. Video links play the current invitation in the guest browser, with reduced motion respected.
- Verify with the guest presentation tests in e2e/specs/landing.spec.ts and the published dashboard share controls.

## 2026-12-21 - Studio review

- Added Blob downloads with a persistent studio fallback. Removed repeated occasion labels from the card and sharing text.
- Reworked guest preview, event checks, photo sharing, ink swatches, opening preferences and template filtering.
- Added a regression case to e2e/specs/landing.spec.ts. Run with Playwright against the web app. Vercel build passed. Renderer smoke tests passed across 23 templates, including deduplication. Full monorepo gates pending in a checkout with dependencies.

## 2026-12-21 - Scroll stories

- Four illustrated card faces in /story and the studio. Birthday-03 now uses Cherry satin.
- Browser-rendered hinged covers, photo pages and ceremony cards. Hosts can record a silent vertical MP4 or WebM where MediaRecorder supports it.
- Guest story can be skipped to reach the regular invitation. No new storage or schema.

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
- Auth: email + password (PBKDF2-HMAC-SHA256, 210k iterations), signed-cookie
  sessions, owner-scoped access. Signup logs the user straight in.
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
- Evidence: **48/48 pytest tests pass** (`cd apps/api; uv run pytest`).

### MS-5/7/8/9 Frontend ✅ (first pass)
- Marketing: landing (CSS-3D envelope hero, scroll-reveal storytelling), templates
  catalogue + details, pricing, how-it-works, faq, support, legal.
- Auth: email + password sign in / sign up (single step; signup logs in directly).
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

1. **Playwright E2E** — now installed and exercised; see Atelier verification below for current evidence and limitations.
2. **Lighthouse/perf gates** for guest + landing routes ( budgets in CI ).
3. **OG image generation** for WhatsApp link previews (FR-SHARE-001/FR-PUB-010) — currently link-only share text.
4. **Real Razorpay test-mode integration run** — provider adapter exists; needs founder-supplied TEST keys + V1–V9 doc verification (Phase 03C §14). Mock provider covers the journey meanwhile.
5. **Alembic initial migration** generated from models (dev currently create_all).
6. **Retention job** (90-day RSVP PII deletion) — policy implemented as documented rule; scheduled job not yet wired.
7. **Account deletion flow** end-to-end (UI records request; backend endpoint pending).
8. **Undo/redo in editor** — present in the existing editor; browser journey exercises it.
9. **Three-visual-direction design exploration** (design phase) before final identity lock.
10. **Admin UI polish** (current admin is API-level; minimal web UI pending).

## How to run

```powershell
# Terminal 1 — API (http://localhost:8000)
cd apps/api
uv sync --extra dev
$env:INVITESTUDIO_PAYMENT_PROVIDER="mock"
uv run uvicorn app.main:app --port 8000

# Terminal 2 — Web (http://localhost:3000)
pnpm install
pnpm --filter @invitestudio/web dev

# Terminal 3 — Design system (http://localhost:3001)
pnpm --filter @invitestudio/design-system dev

# Tests
pnpm --filter @invitestudio/invitation-core test   # 28 unit tests
cd apps/api; uv run pytest                          # 48 API tests
uv run python tests/e2e_journey.py                  # live journey (API must run; mock provider)
```

Auth: email + password. No dev backdoor needed — tests and E2E scripts sign up
fresh accounts with their own passwords (signup is one-shot per email).

## Test results (actual, this session)

| Suite | Result |
|---|---|
| invitation-core (vitest) | 28/28 pass |
| API (pytest) | 48/48 pass (login migration; 1 httpx/starlette deprecation warning, non-failing) |
| Live E2E journey script | 24/24 pass (re-verified after server restart) |
| web typecheck / build | pass / 19 routes |
| design-system typecheck / build | pass / 8 pages |
| Web page smoke (HTTP) | 15/15 routes 200 (incl. editor, checkout, guest, RSVP) |

## Verification session 2 (2026-12-16) — environment findings

- All three servers verified live: :3000 (web), :3001 (design system), :8000
  (API `/api/health` → `{"ok":true}`).
- Full gate re-run: `pnpm turbo run typecheck` 5/5 pass; `next build` clean
  (19 routes); pytest 43/43; vitest 28/28; live journey 24/24 twice.
- **Windows/OneDrive caveat 1:** never run `next build` while `next dev` is
  running — they share `.next` and OneDrive locks (`EINVAL readlink`,
  `EBUSY ...node_modules\.pnpm\...`) corrupt both. Stop dev → build → restart dev.
- **Windows/OneDrive caveat 2:** `tests/e2e_journey.py` prints ✅/❌ and dies on
  cp1252 consoles; run with `$env:PYTHONIOENCODING="utf-8"` (no code change needed).
- Guest/editor/RSVP pages are client-rendered (`"use client"`), so raw-HTML
  content checks are inconclusive; API-level journey + route 200s are the
  evidence. In-browser rendering verification needs Playwright (Remaining #1).
- Animation audit: guest routes import no three/GSAP (CSS/Motion only per rule);
  GSAP ScrollTrigger + R3F confined to marketing components;
  `prefers-reduced-motion` handled in `globals.css` + per-component hooks.

## Atelier redesign — 2026-12-16

- Branch: `feat/cinematic-invitation`. Existing working-tree changes preserved.
- Original Kolam & Ink editorial landing: ivory paper, maroon invitation, fine
  kolam linework, Tamil/English pairing, live name and family-count examples.
- Marketing-only R3F envelope with keyboard/touch control, CSS fallback and
  on-demand frames. GSAP transforms visible paper on natural scroll, no pinning.
- Mobile navigation disclosure with Escape/focus restoration. Palette buttons
  no longer nested inside template links. Content remains visible without JS.
- Product-scoped presentation for catalogue, preview, editor, authentication,
  checkout, dashboard, guest, RSVP and admin; no backend/API rule changes.
- Standalone design-system `/atelier` documents visual and interaction contracts.
- Reference ledger: `docs/design-references.md`. File manifest:
  `docs/atelier-changes.md`. No paid prompts or commercial assets accessed.

### Verified so far

- Core Vitest: **28 passed**. API pytest: **43 passed**, one existing
  Starlette/httpx deprecation warning. Live API journey: **24/24 passed**,
  including mock ₹99 payment, publishing, invoice PDF, RSVP edit and headcounts.
- Workspace typecheck: **5/5 successful**. Sequential production builds of both
  apps passed with `INVITESTUDIO_BUILD_DIR=.next-verify`.
- Real Chromium desktop (1440×1000) and mobile (393×851) screenshots captured;
  computed ivory background and Fraunces heading font verified, zero horizontal
  overflow and zero page errors. Live demo names/counts update correctly.
- Forced WebGL failure retains CSS envelope and keyboard opening. All **14**
  distinct customer navigation destinations discovered on the landing return 200.
- Screenshots and machine-readable evidence: `artifacts/atelier/`.
  These generated files are ignored by git; reproduce with
  `node e2e/inspect-atelier.mjs`.
- New browser specs passing: all a11y axe checks (9), atelier fallback/mobile
  JS-less checks (3), landing checks (5), full customer journey browser test
  (2/2 — create → checkout → publish → family RSVP → dashboard).
- Hero colophon ("Thoughtfully Indian. Effortlessly yours." / "Scroll to unfold
  the story ↓") removed at founder request; landing now ends at the living
  invitation card.

### Build/runtime notes

- Turbo must explicitly allow `INVITESTUDIO_BUILD_DIR`; the first attempt
  stripped this variable and touched the running dev output. That run and its
  interrupted browser results are not acceptance evidence.
- Subsequent isolated concurrent compilation hit a Windows file-sharing lock
  inside `node_modules`. Sequential builds with frontend servers stopped passed.
- Prefer `$env:INVITESTUDIO_BUILD_DIR=".next-verify";
  pnpm turbo run build --concurrency=1` with frontend servers stopped.
- Run the verified web build with the same env variable and
  `pnpm --filter @invitestudio/web start`; DS with
  `pnpm --filter @invitestudio/design-system exec next start -p 3001`.
- API remains on port 8000 in mock payment mode. Real Razorpay provider
  verification still requires supplied test credentials; no live payment used.

## Login migration: OTP → email + password (2026-12-16)

Founder switched auth from email OTP to email + password. Completed the
half-finished migration in the working tree:

- Backend fixes: removed dead `get_or_create_user` import (crashed startup);
  `/signup` now starts a session (previously signup left you logged out);
  `AuthResponse.user` allows null (logout/anonymous `/me` returned `user: null`
  against a non-nullable `dict` → 500); **`hash_password` emitted a 6-part
  `$…$salt$…$$hash$` string that `verify_password` (expecting 4 parts) could
  never match — login was impossible for every user.** Fixed format + added a
  round-trip unit test to lock it.
- Tests: `test_auth.py` rewritten for signup/login/logout/duplicate/wrong-
  password/short-password paths (11 auth tests incl. ownership + admin).
- `e2e_journey.py`, `e2e/helpers.ts`, `e2e/preview-shots.mjs` and
  `e2e/specs/journey.spec.ts` switched from OTP/dev-otp to signup (unique
  timestamped emails; signup is one-shot per email).
- Schema: dev.db was missing `users.password_hash` (create_all doesn't alter
  existing tables) — patched via ALTER TABLE. The initial Alembic migration
  was also missing the column entirely; fixed, and verified full
  table+column parity between `alembic upgrade head` and `create_all`.
- `.env.example` + root `AGENTS.md` updated: auth is email + password; the OTP
  service/model stay for future transactional email, not login.
- Evidence: pytest **48/48**; workspace typecheck+test **10/10**; live journey
  **23/23** (signup → publish → RSVP → dashboard → invoice PDF) against a
  restarted API; Playwright UI journey **2/2** (signup through the real /auth
  page → checkout → guest RSVP → dashboard).
- Founder-reported UI fixes (same session): `Don&apos;t` rendered literally on
  /auth (HTML entity inside a JS string literal, not JSX text) — fixed;
  empty venue dropdown now says "No venues yet — add one under Venues first"
  (venues are host-created in the Venues tab; the ceremony select only lists
  those — verified via browser: added venue appears in the dropdown);
  HC-04 "This ceremony has no venue" **Fix** dead-ended on the empty ceremony
  select — it now jumps to the Venues panel, creates a venue card (focused,
  ready to type) and links it to the reporting ceremony, so filling name +
  address fully clears HC-04. Venue-by-id issue paths (`venues.find(id=X).name`
  etc.) now resolve to the right DOM field for scroll/focus. Verified in
  browser (5/5 checks) + Playwright journey still 2/2.


## Greeting Card & Website Polish (2026-12-16)

- Added shared greeting-card & ornament system (`apps/web/components/card/`):
  - `CardOrnament.tsx`: layout-specific SVG crests (`ceremonial`, `editorial`, `minimal`, `festive`, plus temple/toranam variants), corner filigree brackets, ornamental dividers, and embossed `WaxSeal`.
  - `GreetingCard.tsx`: tactile cardstock invitation with double filigree border, paper grain, hero photo framing, crisp ceremony date pillars, WCAG AA contrast helpers, live countdown pill, and bilingual CTA (pure CSS/SVG on guest routes; zero Three.js/GSAP).
  - `InvitationEnvelope.tsx`: sealed greeting envelope with embossed wax seal, peeking bilingual card, and CSS unsealing transition for `/i/[slug]`, `/templates/[id]`, and editor preview.
  - `TemplateCardArt.tsx` & `TemplateSpecimenViewer.tsx`: miniature layout-aware card previews on `/` and `/templates`, plus interactive Envelope/Card, EN/தமிழ், and palette specimen viewer on `/templates/[id]` and quick-preview modal.
  - `CardAtmosphere.tsx`: pure CSS/SVG `FloatingPetals`, parting `CeremonialGateOverlay`, and 3D pointer-tilt + dynamic specular foil `TiltCard` (`prefers-reduced-motion` safe).
- Upgraded Hero (`Hero3D.tsx`, `Hero.tsx`, `Envelope3D.tsx`, `WebsiteEntrance.tsx`, `MultiCardSuite.tsx`, `HeritageGallery.tsx`, `atelier.css`, `globals.css`, `Reveal.tsx`):
  - `WebsiteEntrance`: full-screen 3D-perspective carved maroon & gold palace-door entrance (`is-entrance-door-left`/`right`) with subtle South Indian temple & brass lamp reliefs (`temple-gopuram.jpg`, `temple-lamps.jpg`), split Kolam mandala, golden seam glow, `IS` wax seal, and floating petals; stays sealed until center click and swings open slowly over **4.2s** (`4200ms`), with navbar `"✦ Door intro"` and footer `"✦ Replay door welcome"` triggers.
  - `HeritageGallery` + `apps/web/public/images/`: 4 original editorial South Indian photos (`temple-gopuram.jpg`, `temple-lamps.jpg`, `kolam-courtyard.jpg`, `mandapam-floral.jpg`) paired with 4 feature pillars.
  - `GreetingCard`, `InvitationEnvelope`, `LiveCountdown`, `CalendarActions`, `MultiCardSuite`: patterned kolam envelope liner with vintage Chennai temple postage stamp & postmark; 4 switchable card inserts inside every invitation (`01 · Main Card`, `02 · Blessings`, `03 · Ceremonies`, `04 · Temple & Venue`); real-time 4-unit (`Days / Hrs / Min / Sec`) Muhurtham countdown; one-tap `.ics` & Google Calendar ceremony actions; SVG `is-kolam-draw` stroke-draw crests; and interactive 3D fanned 5-design card deck on `/`.
  - High-DPI 3D greeting card canvas texture with `toneMapped={false}`, 3D celebratory gold spark motes on open, cleaner extraction above the pocket, arched stage framing with floating petals, occasion marquee ribbon on `/`, non-clipped CSS envelope fallback, and `prefers-reduced-motion`-safe reveal animations.
- Unified product chrome & pages:
  - Shared `AnimatedHeader` + `SiteFooter` across `/templates`, `/templates/[id]`, `/how-it-works`, `/pricing`, `/faq`, `/support`, `/legal`.
  - Upgraded `/create` Step 1 occasion/template picker, `GuestPreview` (device bezel + `Sealed envelope` / `Open card` toggle), `/auth`, `/checkout/[invitationId]`, `/i/[slug]/rsvp`, and `/dashboard`.
- Evidence (post-final-edit):
  - `tsc --noEmit` (`@invitestudio/web`, `--typeRoots ./node_modules/@types,../../node_modules/@types`): pass.
  - `invitation-core` vitest: **28/28 passed**.
  - API pytest: **48/48 passed**.
  - Playwright (`a11y.spec.ts`, `atelier.spec.ts`, `journey.spec.ts`, `landing.spec.ts`, `--project=desktop`): **17/17 passed**. (Visual regression baselines in `visual.spec.ts` need `--update-snapshots` after these intentional visual upgrades.)

## Multi-Phase Platform Upgrade — 2026-12-17

### Completed & verified in this session

1. **Authentication & Session Integrity (Phase 2)**
   - **Root causes fixed**:
     - `.env.example` set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` and `apps/web/lib/api.ts` baked it into client fetches, bypassing Next.js same-origin `/api/*` rewrites; cross-origin fetches with `SameSite=Lax; Secure=False` dropped `is_session` and redirected `/dashboard` back to `/auth`. Forced relative `/api/*` calls (`BASE = ""`) in browsers with `cache: "no-store"`.
     - `is_https_request()` in `apps/api/app/security.py` now sets `Secure=True` behind TLS proxies (`X-Forwarded-Proto: https`) and matching `clear_session_cookie`.
     - Added HMAC-SHA256 signed `is_session` tokens (`sign_session_id`/`verify_signed_session`), explicit `session_expired` vs `invalid_session` reason handling, sliding-window rate limiting (`app/rate_limit.py`), and sign-out redirect-race fix in `AuthProvider`.
     - Added OTP-backed password recovery (`POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `/auth` Reset Password flow) revoking prior sessions.
2. **Three-Experience Separation & Modular Cleanup (Phases 3–4)**
   - Route groups under `apps/web/app/`: `(marketing)` (`/`, `/features`, `/showcase`, `/how-it-works`, `/pricing`, `/faq`, `/support`, `/legal`), `(auth)` (`/auth`), `(host)` (`/dashboard/*`, `/templates/*`, `/create`, `/checkout/[invitationId]`, `/admin`), and `(guest)` (`/i/[slug]`, `/i/[slug]/rsvp`, `/r/[token]`).
   - Added Next.js `middleware.ts` session-cookie check + `<RequireAuth>` layout guard + API `require_user` gating on `/api/templates` and `/api/templates/{id}` (leaving `/api/templates/showcase` public).
   - Extracted `EditorFields`, `DetailsPanel`, `SchedulePanel`, `VenuesPanel`, `PhotosPanel`, `AppearancePanel` out of `(host)/create/page.tsx` and added `PublishSuccessCard` (`apps/web/components/publishing/PublishSuccessCard.tsx`) with QR PNG download, WhatsApp share, copy link, open URL, invoice PDF link, edit/guests/RSVPs/dashboard actions.
3. **Payment Integration (Phase 6)**
   - Reused existing `provider_order_id` on open Razorpay orders, expired stale open orders on provider change, enforced `paid_unpublished` recovery without double charging, and added Checkout `prefill`.
   - Verified `scripts/verify_razorpay_live.py` with TEST keys in git-ignored `apps/api/.env.local` (**6/6 PASS**, order `order_UD8jyHWFXQwWg3`, `amount=9900`, `currency=INR`, `status=created`).
   - Investigated Razorpay browser `/v1/standard_checkout/payments/create/ajax` HTTP 400 (`"International cards are not supported"` on `4111111111111111`); domestic Visa test card `4100280000001007` passed card validation with 0 console/network errors and entered Razorpay OTP screen (full payment capture tested separately via mock-provider E2E).
4. **Four Design Systems, Expanded Catalog & Studio Exports (Phases 8, 12, 13, 15, 16, 17, 19, 21, 24, 26)**
   - Defined `DESIGN_SYSTEMS` (`tamil-heritage`, `modern-editorial`, `joyful-celebrations`, `royal-luxury`) in `packages/tokens/src/design-systems.ts` + interactive showcase at `apps/design-system/app/systems/page.tsx` (`/systems`).
   - Expanded backend template catalog to **83 templates** across **20 occasions**, 4 design systems, and 4 formats (`apps/api/app/templates_catalog/`); fixed `celebration-01` category to `"anniversary"`; added search/filters/favourites/recently-viewed/related designs on `/templates`.
   - Added AI Cultural Assistant (`POST /api/assist/suggest`, OpenRouter-compatible + deterministic Tamil/English fallback) with mandatory user-review modal (`CulturalAssistModal.tsx`), Health Check 2.0 (`HC-08`, `HC-09`, `HC-10`, `HC-17`), PNG/JPG/Print-PDF export (`lib/export-card.ts` + `@media print`), Open Graph PNG (`/api/guest/{slug}/og.png` + `generateMetadata`), Elder Mode + SpeechSynthesis voice playback + Digital Guestbook wishes (`/api/guest/{slug}/wishes`), optional RSVP Logistics (`rsvp_logistics` table + catering/stay/transport summary + CSV columns), and Host Event Checklist (`event_tasks` table CRUD) with Alembic migration `2c8d1a4e9f01`.
   - Fixed mobile viewport (`320px`–`430px`) overflow caused by stacked cardstock layers and fixed-width envelope.

### Verified test results (2026-12-17, after final edits)

| Suite | Result |
|---|---|
| `invitation-core` Vitest | **29/29 passed** (`pnpm --filter @invitestudio/invitation-core test`) |
| API Pytest | **63/63 passed** (`cd apps/api; uv run pytest -q`) |
| Alembic migration parity | **PASS** (`alembic upgrade head` matches `create_all`, 15 tables) |
| TypeScript (`web` + `design-system`) | **PASS** (`tsc --noEmit` exit 0 on both apps) |
| Production builds (`web` + `design-system`) | **PASS** (`next build --no-lint`: 35 routes on `web`, 11 routes on `design-system`) |
| Playwright E2E (desktop + 9 viewports 320px–1920px) | **33/33 passed** (`auth`, `journey`, `landing`, `a11y`, `atelier`, `responsive-security`) |
| Playwright E2E (`--project=mobile` + desktop responsive) | **16/16 executed passed** (1 desktop-only skipped in mobile profile) |
| CI Secret Scan (`rzp_live_`, `sk_live_`, `whsec_`) | **0 leaks** |

### Remaining / Post-MVP Items

- Push changes and deploy updated `apps/web` & `apps/api` to staging/production hosting; run `alembic upgrade head` against hosted PostgreSQL.
- Multi-tenant B2B agency workspaces/brand kits, private shared post-event photo albums (beyond guest wishes), and scheduled 90-day retention worker remain post-MVP extensions.
- Freeform drag-and-drop canvas Advanced Studio remains deferred per `AGENTS.md` (form-based Quick Studio + PNG/JPG/Print-PDF export are shipped).
- Run Lighthouse CI budgets & multi-engine Firefox/WebKit Playwright suites and `--update-snapshots` for `visual.spec.ts` after the landing-page upgrades.

## Razorpay Test Payment, Invoice Delivery & Landing Redesign — 2026-12-17

- **Payment & Invoice Pipeline Fixes (`apps/api/app/routers/commerce.py`, `apps/api/app/services/payments.py`, `apps/api/app/routers/dashboard.py`)**:
  - Fixed `POST /api/commerce/confirm` double-nested `"invoice"` wrapper so Razorpay checkout returns top-level `invoice.id` and `invoice.reference` directly to the client.
  - Fixed `_ensure_invoice` reference/storage-key mismatch so the PDF content, database `Invoice.reference`, and `storage_key` (`{ref}-v{version}.pdf`) match and never collide across orders.
  - Included `"invoice"` in idempotent `_reconcile` / `_settle` responses and `"id"` in `GET /api/dashboard/invitations/{id}` invoices so paid-unpublished and published checkout views always recover the invoice PDF link.
  - Enabled `"payment_capture": True` on Razorpay `POST /v1/orders` and added `GET /v1/orders/{id}/payments` fallback in `fetch_payment_status`.
- **Checkout & Post-Publish Hub (`apps/web/app/(host)/checkout/[invitationId]/page.tsx`, `apps/web/components/publishing/PublishSuccessCard.tsx`)**:
  - Added Razorpay test-mode payment instructions (UPI `success@razorpay`, Netbanking → Success, Domestic Card `4100 2800 0000 1007` + OTP `123456`) and clear deliverables checklist on Checkout.
  - Upgraded `PublishSuccessCard` with a dedicated **Test Payment Receipt** card (Order ref, Invoice ref, `TEST DOCUMENT` badge, primary PDF download CTA) alongside the live `/i/<slug>` link, QR PNG, and WhatsApp share.
- **Landing Pages Redesign (`EditorialBento.tsx`, `GuestPassPreview.tsx`, `/how-it-works`, `/pricing`, `docs/design-references.md`)**:
  - Researched luxury digital stationery & modern SaaS/editorial sites (`blissandbone.com`, `greenvelope.com`, `paperlesspost.com`, `invoria.online`, `linear.app`, `attio.com`, `awwwards.com`, `lapa.ninja`) and documented original Kolam & Ink mappings in `docs/design-references.md`.
  - Added `EditorialBento` (interactive EN/Tamil script pairing, 17-rule Health Check simulator, 4 design-system swatch switcher, living-link update toggle, ₹99 publish output card) and `GuestPassPreview` (4-stage mobile guest walkthrough: Sealed envelope, Living card, Elder high-contrast mode, Family QR entry pass).

### Verified test results (2026-12-17, post-final-edit)

| Suite | Result |
|---|---|
| `invitation-core` Vitest | **29/29 passed** (`pnpm --filter @invitestudio/invitation-core test`) |
| API Pytest | **64/64 passed** (`cd apps/api; uv run pytest -q`) |
| TypeScript (`web` + `design-system`) | **PASS** (`tsc --noEmit --typeRoots ./node_modules/@types,../../node_modules/@types` exit 0 on both apps) |
| Production builds (`web` + `design-system`) | **PASS** (`next build --no-lint` with `INVITESTUDIO_BUILD_DIR=.next-verify`: 36 routes on `web`, 13 routes on `design-system`) |
| Live Razorpay TEST order (`scripts/verify_razorpay_live.py`) | **6/6 PASS** (`order_UDBvgAzAcUqGvx`, `9900` paise, `INR`) |
| Live Razorpay TEST payment in Chromium | **PASS** (Netbanking → Success → `PublishSuccessCard` → PDF `TI-42ABAF05` (`%PDF-1.3`, 17,329 bytes) → live `/i/HXYbZFl5waP0O_oV` guest invitation) |
| Playwright E2E (`--project=desktop`: `a11y`, `atelier`, `journey`, `landing`, `responsive-security`) | **30/30 passed** |
| Playwright E2E (`--project=mobile`: `landing`) | **2/2 executed passed** (1 desktop-only skipped) |
| Vercel Production Deploy (`invitestudio-api` + `invitestudio-web`, 2026-12-18) | **READY** (`https://invitestudio-api.vercel.app` & `https://invitestudio-web.vercel.app`, `/api/health` 200, `/` 200) |
| Live Vercel Production Razorpay TEST E2E (Chromium) | **PASS** (Netbanking → Success → `PublishSuccessCard` → PDF `TI-9169874C` (`%PDF-1.3`, 17,329 bytes) → live `https://invitestudio-web.vercel.app/i/yLbwokp9gkAoJvrr` guest page) |

## Canva-Style Redesign, Multi-Color Templates & Public Studio (`feat/modern-canva-studio`) — 2026-12-18

- **Botanical Forest Emerald & Alabaster Editorial Palette (`packages/tokens`, `packages/ui`, `apps/web`)**:
  - Purged generic AI blue/indigo and muddy cream/terracotta in favor of an architectural stationery palette: Alabaster (`#f7f6f2`), Gallery White (`#ffffff`), Obsidian (`#111111`), Forest Emerald (`#0f5132`), and Champagne Brass (`#c59b3b`), paired with unified `Plus Jakarta Sans` + `Inter` + `Noto Sans Tamil`.
  - Added architectural scroll-opening twin doors (`ScrollEntranceDoors`) wrapping the Hero on `/` so visitors scroll smoothly through the brass-trimmed entrance directly into the studio hero without modal buttons or header replay popups; removed rangoli/kolam/temple/flower art, sparkle symbols (`✦`, `✨`), numbered prefixes (`01 /`), and middle-dot copy separators (`·` -> `-`).
  - Split duplicate header CTAs into distinct **`Sign in`** (`/auth`) vs **`Design free`** (`/studio`), widened marketing/dashboard containers (`max-w-[1360px]`–`1600px`), and replaced empty-state blanks with quick-start templates.
- **Public Free Studio & Canva-Beating Differentiation (`/studio`, `/create`, `CompetitorComparison.tsx`)**:
  - Launched public `/studio` (no sign-in required) with direct click-to-edit on the card preview (`GreetingCard` `editable`), free PNG/JPG/Print-PDF downloads, 1-click WhatsApp invite copy, and seamless ₹99 live-link upgrade handoff via `localStorage`.
- **Multi-Color Templates & Compact Pocket Cards (`templates_registry.py`, `expanded.py`, `palettes.ts`, `GreetingCard.tsx`, `GuestInvitationClient.tsx`, `InvitationEnvelope.tsx`, `LiveCountdown.tsx`)**:
  - Expanded all 83 templates to 6+ vivid non-AI stationery palettes (Forest Emerald & Gold, Blush Rose & Berry, Festive Coral, Ocean Teal & Sun, Botanical Sage, Garnet Crimson & Brass, Warm Peach & Clay, Obsidian & Brass, Alabaster & Emerald).
  - Made `GreetingCard` compact (`max-w-[390px]`), replaced square countdown boxes with a single-line pill strip, framed guest invitations on a bright alabaster gallery backdrop with crisp white control pills, moved Maps & Calendar `.ics`/Google sync cleanly below the card, and upgraded `InvitationEnvelope` to a fanned card-stack unfold reveal.

### Verified test results (2026-12-18, post-final-edit on `feat/modern-canva-studio`)

| Suite | Result |
|---|---|
| `invitation-core` Vitest | **29/29 passed** (`pnpm --filter @invitestudio/invitation-core test`) |
| API Pytest | **64/64 passed** (`cd apps/api; uv run pytest -q`) |
| TypeScript (`web` + `design-system`) | **PASS** (`tsc --noEmit --typeRoots ./node_modules/@types,../../node_modules/@types` exit 0 on both apps) |
| Production builds (`web` + `design-system`) | **PASS** (`next build` with `INVITESTUDIO_BUILD_DIR=.next-verify`: 37 routes on `web`, 13 routes on `design-system`) |
| Playwright E2E (`--project=desktop`, post-final-edit) | **38/38 executed passed** (1 mobile-only skipped; covers `a11y`, `atelier`, `auth`, `journey`, `landing`, `responsive-security` 320–1920px, `visual`) |
| Playwright E2E (`--project=mobile`, post-final-edit) | **3/3 executed passed** (4 desktop-only skipped) |

## Press studio comparison - 18 December 2026
Based on feat/modern-canva-studio. Free studio, scroll doors, shared card renderer, ceremony-specific downloads and compact guest view. Existing bilingual records retained. No payment changes. Check /, /studio, /showcase and /i/[slug]. Local checkout unavailable in connector workspace. Full web and API suites pending. Verify preview before merging.

Preview verification - first build passed Next.js compilation, type checks and 33 static pages on Vercel. Desktop Chrome verified door scrolling, anonymous studio, blank headline and palette change retaining text. PNG event timed out in cloud browser. Added explicit save fallback, merged featured and built-in catalogues and updated Playwright tests. Checked text/background contrast 8.52 to 12.91 and ran stubbed canvas smoke checks on 96 combinations. Full browser and API suites remain unverified.

## Event workspace - 18 Dec 2026
Full width shell, selected event, attendance per ceremony, anonymous vendor summary, existing checklist API and interactive card preview. /workspace-demo uses synthetic data and in-memory tasks only. Test dashboard with one or many events, slow API, filter changes and reduced motion. Vercel build and Chrome review pending at commit time. No migration or billing changes.

## Photo collections - 18 December 2026
Added /design-system on the web deployment, an unlisted interactive reference using production components, distinct from the historical standalone docs app. Shared 4:5 renderer supports six original photo layouts plus twelve illustrations. New projects start with blank wording. Try /showcase, /studio?template=wedding-05 and /design-system. Local photos and crop choices stay in the studio tab, not in cloud drafts. Live uploads still use the authenticated Photos panel. Vercel build and browser testing pending at commit time.

## Event suite preview - 18 December 2026

Isolated branch feat/event-suite. Free studio transfers a cropped JPEG and invitation fields through tab storage. Account save, check and publish use one save path. The dashboard estimates meal orders using per-event counts and stores capacity and rates on this device. Selected events export as an India-time calendar and offline text. The home page includes a sample-only interactive tour. Preview verification tracked separately from payment and authenticated tests.

Studio follow-up - added same-tab 24-hour draft restore, wording and layout history, guest preview and a change guard before publishing. Node checks passed for overnight calendar dates, UTF-8 folding, draft expiry and 162 simulated image crops.

## Birthday and headline fixes - 21 December 2026
- FR-TPL-001 / HC-01 / HC-02 - unified the public headline and derived default sharing title. Optional custom titles do not replace card text. Existing invitation records are not migrated.
- Birthday designs 06 and 07 use dedicated illustrations. Seven birthday themes have individual wording. Message choices always ask before replacing a populated message.
- Node checks passed for repeated names, separate link titles, Tamil fallback, sharing text and 160 simulated layout/palette combinations. These checks use approximate text metrics. Full workspace gates and authenticated publishing pending. Run pnpm turbo run typecheck test build and the landing Playwright spec in a full checkout.

## Celebration gallery release • 2026-12-23

The public reference was the Git deployment of `feat/share-card-and-video` at `447c85a`. The default checkout was older. Application commit `6bb29ad` on `feat/celebration-gallery` is deployed at https://invitestudio-celebrate.vercel.app/. The original invitestudio-in alias remains unchanged. The new alias alone is public by owner approval.

- Replaced the entrance with an immediately visible gallery. Introduced eight original illustrated editions, static examples from the same card renderer, occasion filtering, saved designs and side-by-side wording previews.
- Added bilingual studio controls, selected-language WhatsApp text and video handoff, multi-page printing, missing translation warnings and overnight overlap review. Browser storage is scoped to local favourites and tab-specific draft/wording transfers.
- Added response filtering by service and ceremony, visibility into possible duplicate replies, refreshed data and counts-only vendor downloads. The full export remains owner-only. Duplicate flags are advisory.
- Research, sources and launch criteria are in [the release review](docs/research/celebration-release.md). The commercial checkout remains in test mode. Agency roles, production payment and privacy controls, high-volume delivery and measured service targets remain open.

### Verification

- Both Vercel projects built from the release commit. The customer app completed Next.js compilation, type validation and generation of 37 pages. All 18 anonymous smoke checks passed including the public API health check, 401 for the private catalogue and redirect for the host dashboard.
- Local FastAPI tests passed (64). The mock-provider journey passed 23 checks covering signup, payment and publication, guest replies, host totals, editing, invoicing and access denials. Invitation-core passed 29 tests. The two planning tests passed, covering private filtered counts and overnight overlaps.
- At 390px, a fresh anonymous browser opened the new alias, changed the featured design, edited a bilingual card, saved a draft, downloaded a 1600 × 2000 Tamil PNG and verified the Tamil share message. The desktop gallery, keyboard navigation, favourites, personalisation transfer and print staging were exercised on the deployed app.
- Reproduce the package checks with pnpm 10.19.0 and `pnpm turbo run typecheck test build`. Use `uv run pytest` from apps/api and `uv run python tests/e2e_journey.py http://127.0.0.1:8100` with a local mock API listening on 8100. Browser verification used system Chromium and a separate Playwright configuration pointed at the release URL. No real payment or production RSVP was submitted.
- All nine desktop Playwright scenarios passed against the deployed site. The two guest-link player cases use a stubbed invitation payload. A separate local API journey exercises actual mock-provider publication and RSVP persistence. Print tests confirm page staging, without testing a physical printer.

## 2026-12-23 - Palace entrance release

The customer web build at commit `c0371b6` on `feat/palace-entrance` serves https://invitestudio-celebrate.vercel.app/. Only this approved alias moved. The original invitestudio-in deployment and project-wide access settings remain unchanged. Checkout uses the existing ₹99 test mode.

- A hinged, reversible palace entrance opens on scroll, tap or keyboard. The featured cards unfold and rotate on selection. A reduced-motion preference skips the doors. The studio previews this effect and the published invitation sharing controls can select it for a guest URL or QR.
- Four additional editable illustrations bring the illustrated edition collection to twelve. Seven sets generate editable English and Tamil ceremony labels, date offsets and suggested times. The set transfer stays in a tab for up to 24 hours. Hosts still need to review dates and add locations.
- The player offers palace doors, a gold gatefold and floating cards, with four playback and recording speeds. Uploaded photo pages are optional. The choices for exported video are session settings. They do not persist as host preferences on the server.
- Guests can save selected events to a PNG, text file or calendar. The calendar can include an opt-in alarm. Short venue changes and overlaps are flagged. Map QR codes need a supplied web link. Offline copies are snapshots and calendar apps decide how to handle alerts.
- The [product comparison](docs/research/celebration-release.md) covers 38 services, including adjacent platforms. Enterprise identity, delegated roles, audit history, production billing, privacy and recovery testing remain open launch requirements. The feature comparison uses public sources, without paid account trials or customer interviews.

### Verification

- Vercel compiled, type-checked and generated 37 pages. All 23 anonymous checks against the public alias passed, including API health, guest artwork, catalogue access and the dashboard redirect.
- The local production build passed. The first workspace type check raced with Next regenerating the route files. The separate web type check passed after generation. The workspace reported 29 passing invitation-core tests from cache. All 64 API tests passed, with a Starlette test client deprecation warning. The four planning tests passed, including Tamil calendar alarms and sharing on the approved domain.
- The local production browser run passed 25 of 26 cases on Chromium with desktop and emulated phone viewports. The desktop sample meal counter dropped early slider input before hydration. The release now delays enabling controls until they are ready. All three follow-up browser cases against the public deployment passed, including that counter, the bilingual set across New Year, and three distinct video frames with the adjusted export duration. Guest-link player cases use a stub invitation. These checks do not certify real devices, production payment processing or enterprise readiness.
- A separate anonymous check on the deployed story gallery used a 390 × 844 Chromium phone viewport. Temple bells with Palace doors at 1.5× produced a 731,581-byte MP4 that decoded at 720 × 1280.

## 2026-12-23 - Invitation design and account release

The approved Celebrate alias now serves web application commit `26ba1b1` from `feat/atelier-experience`. The existing invitestudio-in site, payment mode and project-wide Vercel access settings were unchanged.

- Sign in and Sign up are visible on desktop and mobile. The host sign-in, account creation, password reset and signed-in navigation use the existing email/password API. Studio account saving sends the tab's design through sign-in, separately from test checkout.
- The home page shows a Motion for React card fan with pointer tilt, animation controls and touch navigation. The template library, sets, motion player, planning demo and account have their own pages. The palace opening remains at /palace. The new /unbox showroom uses a physical flap, seal and card lift with a WebGL front and back and a CSS fallback. A lightweight version is available as a published guest link and studio preview. Colour options on the sample are for preview.
- Template comparison accepts up to three candidates, two scripts, date, venue and a name order swap. /story previews four effects, including staggered rotating paper strips. Personalise carries the choice into the studio video player. Device-only favourites and account drafts are separate.
- [Public competitor workflow evidence](docs/research/celebration-release.md) records the screens visited, the comparisons and forms actually opened, and access limitations. No ranking claim or enterprise certification was made.

### Verification

- Vercel built the application. The public release passed all 29 anonymous route, asset and access checks. Anonymous Chromium confirmed a WebGL canvas after unsealing, rotation to the schedule, reopening on a phone viewport, the auth layouts and the paper ripple handoff to the studio. Three Playwright phone tests passed against the public web build for browsing, envelope-first playback and a two-card comparison through to the studio. The guest link test used synthetic invitation data. These are emulated viewports.
- The local workspace type and package tests passed. FastAPI passed all 64 tests with a Starlette test client deprecation warning.
- Both production builds passed. The customer app generated 41 pages. All four local production browser scenarios passed in e2e/specs/auth.spec.ts. They cover protected routes, sign-up and refresh persistence, sign-out, restored sign-in destination, handling an unavailable session endpoint, password reset using the local mock provider, and creating, saving, reloading and finding a cloud invitation from an anonymous design. No account was created on the public deployment. Production reset-email delivery is unverified.
- To repeat, run the FastAPI mock instance on port 8100, set API_BASE_URL_INTERNAL=http://127.0.0.1:8100 and INVITESTUDIO_BUILD_DIR=.next-verify, then run pnpm turbo run typecheck test followed by pnpm turbo run build. Use the same variables for Next start, run the auth tests locally and keep mock recovery confined to that instance.

## 2026-12-24 • Palace comparison

[Palace](https://invitestudio-palace.vercel.app/) is the public comparison for app commit 89c9559 on feat/palace-edition. The original and Celebrate aliases were checked against their prior deployment IDs and remain unchanged. Only the Palace alias has a new public access override.

- Added the illustrated night scene, a daylight option, scroll-driven doors and envelope, a moving gallery with pause and keyboard support, and shared tab preview wording across the fan, comparisons, sets, 3D samples, films and editor. Guest links use lightweight entrances. They drop the scroll runway once opened to preserve access to video and RSVP.
- Grouped editor tools into Save, Preview and Download. Publishing lives in Review & share. One phone PNG can contain up to 12 ceremony and language combinations. Print all remains available for longer sets.
- Local production verification passed both builds, all package type and test commands, 29 core tests and 64 FastAPI tests. FastAPI still reports the Starlette test client deprecation warning. All 48 Playwright cases from auth.spec.ts and landing.spec.ts passed across desktop and phone-sized Chromium using the local API on port 8100. These include the original two regressions found during this pass, the night entrance video transition and the next design in the envelope.
- All 31 anonymous Vercel route, asset, API and access checks returned their expected statuses. Phone viewport checks on the public build passed for the Tamil homepage to studio workflow and the night guest link to film and RSVP using a synthetic guest response. Separate live desktop and phone runs checked gallery movement and pause, opening the personalised envelope and arriving in the studio with the same headline.
- Payment remains in test mode. Physical-device testing, production email recovery, merchant onboarding and the enterprise launch checks in docs/research/celebration-release.md remain open. No live payment was attempted.
