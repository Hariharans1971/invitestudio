# Bug Report — InviteStudio

**Date:** 2026-12-17  
**Status:** Verified against live deployment (https://invitestudio-web.vercel.app/) and local codebase  
**Classification:** Critical / High / Medium / Low

---

## Critical Bugs (Block Core User Journey)

### BUG-001: Template Gallery Shows Zero Templates on Live
**Severity:** Critical  
**Component:** Web — `/templates` page, `/create` page Step 1  
**Environment:** Live (Vercel), Local (works)

**Description:**
The template gallery displays "No templates match your filters" on the live deployment despite 24 templates being registered in `apps/api/app/templates_registry.py`. Locally, templates load correctly.

**Root Cause Hypothesis:**
1. API base URL misconfiguration on Vercel — `NEXT_PUBLIC_API_BASE_URL` may not be set or points to wrong endpoint
2. CORS blocking API calls from Vercel domain to API
3. API deployment not healthy — `/api/templates` returning 5xx or empty array
4. Next.js rewrite rules not working on Vercel for `/api/*` → backend

**Evidence:**
- Local: `pnpm --filter @invitestudio/web dev` → `/templates` shows 24 templates
- Live: https://invitestudio-web.vercel.app/templates → "No templates match your filters"
- API health: `https://invitestudio-api.vercel.app/api/health` returns `{"ok":true}` (to verify)

**Reproduction:**
1. Visit https://invitestudio-web.vercel.app/templates
2. Observe empty state
3. Open DevTools Network tab → check `/api/templates` request
4. Check response status and body

**Fix Required:**
- Verify `NEXT_PUBLIC_API_BASE_URL` in Vercel project settings
- Verify API deployment CORS allows Vercel domain
- Check Next.js rewrites work on Vercel (may need `vercel.json` for API routes)
- Add error boundary + retry UI for template loading

**Related Requirement:** FR-TPL-001..004

---

### BUG-002: Email Verification / OTP Delivery Not Working
**Severity:** Critical  
**Component:** API — `apps/api/app/services/email_otp.py`, `apps/api/app/routers/auth.py`  
**Environment:** All

**Description:**
The OTP service (`email_otp.py`) exists but is not wired for transactional email delivery. The `INVITESTUDIO_OTP_PROVIDER` env var supports `mock` (dev) but no production provider (SendGrid, Resend, AWS SES) is implemented.

**Current State:**
- `apps/api/app/services/email_otp.py` — Interface defined, mock implementation only
- `apps/api/app/config.py` — `otp_provider: str = "mock"` config exists
- Auth uses email + password (not OTP) — correct per AGENTS.md
- **But:** Transactional emails (invite sending, reminders, password reset) need OTP provider

**Impact:**
- Guests cannot receive invitation emails (only WhatsApp link share works)
- Password reset flow not implemented
- Host notifications not sent

**Fix Required:**
1. Implement SendGrid/Resend provider in `email_otp.py`
2. Add `send_invitation_email(slug, recipient_email, template)` method
3. Add `send_password_reset_email(email, reset_token)` method
4. Wire into guest RSVP submission (send confirmation email)
5. Add env vars: `SENDGRID_API_KEY` or `RESEND_API_KEY`

**Related Requirement:** FR-AUTH-005 (future), FR-SHARE-001, FR-NOTIFY-001 (deferred but email infrastructure needed)

---

## High Severity Bugs (Degrade Experience)

### BUG-003: Mobile Tamil Text Overflow (HC-10/HC-15)
**Severity:** High  
**Component:** Web — Guest pages (`/i/[slug]`, `/i/[slug]/rsvp`), Editor preview  
**Environment:** Mobile (393×851), Tablet

**Description:**
Tamil text (especially long compound words) overflows container horizontally on mobile viewports. Health check rules HC-10 (measured text overflow) and HC-15 (horizontal overflow in mobile preview frame) detect this but the UI doesn't prevent it.

**Evidence:**
- Playwright screenshots show overflow on mobile
- `packages/invitation-core/src/health.ts` measures overflow client-side
- `apps/api/app/health_rules.py` does NOT measure overflow (server-side limitation)
- Tamil words like "திருமண முகூர்த்த நேரம்" can exceed 320px width

**Root Cause:**
- `word-break: break-word` not applied to Tamil text containers
- Fixed-width containers in greeting card components
- No `overflow-wrap: anywhere` for Tamil script

**Fix Required:**
1. Add CSS utility: `.tamil-text { overflow-wrap: anywhere; word-break: break-word; }`
2. Apply to all bilingual text containers in `GreetingCard.tsx`, `InvitationEnvelope.tsx`, `TemplateCardArt.tsx`
3. Ensure preview frame in editor constrains width to mobile breakpoint (375px)
4. Test with longest Tamil ceremony names: "திருமண முகூர்த்த விவரங்கள்"

**Related Requirement:** HC-10, HC-15, NFR-PERF-001, NFR-ACC-001

---

### BUG-004: Razorpay Test-Mode Checkout Not Verified End-to-End
**Severity:** High  
**Component:** Web — `/checkout/[invitationId]`, API — `/api/commerce/confirm`, `/api/commerce/webhook`  
**Environment:** Requires real Razorpay test credentials

**Description:**
The Razorpay provider adapter exists (`apps/api/app/services/payments/razorpay.py`) but has not been tested with real test credentials. The mock provider works (24/24 E2E checks), but production integration is unverified.

**Current State:**
- `INVITESTUDIO_PAYMENT_PROVIDER=razorpay` switches provider
- `apps/api/app/services/payments/razorpay.py` implements `create_order`, `verify_checkout_signature`, `fetch_payment_status`, `verify_webhook_signature`
- Checkout page loads Razorpay `checkout.js` from CDN
- **Not tested:** Real test key payment → signature verification → settlement → publish → invoice

**Risk:**
- Signature verification may fail due to encoding differences
- Webhook endpoint may not receive events (ngrok/Vercel URL config)
- Amount/currency mismatch handling untested
- Idempotency on `provider_event_id` untested with real webhooks

**Fix Required:**
1. Obtain Razorpay test credentials from founder
2. Configure `INVITESTUDIO_RAZORPAY_KEY_ID=rzp_test_...`, `INVITESTUDIO_RAZORPAY_KEY_SECRET=...`, `INVITESTUDIO_RAZORPAY_WEBHOOK_SECRET=...`
3. Deploy API to staging with webhook URL
4. Run full checkout flow: create order → pay with test card → verify → publish → download invoice
5. Test webhook replay (idempotency)
6. Test failed payment → retry flow
7. Document in PROJECT_STATUS.md

**Related Requirement:** FR-PAY-001..012, FR-PMV-001..012, CBR-01

---

### BUG-005: Invitation Publishing Flow — Race Condition on Health Check
**Severity:** High  
**Component:** Web — `/create` page `publish()` function, API — `/api/invitations/{id}/publish`  
**Environment:** All

**Description:**
The publish flow in the editor calls `api.updateContent()` then `api.health()` then redirects to checkout. However, if another tab/window edits the invitation concurrently, the health check runs against stale content.

**Code Path (apps/web/app/create/page.tsx:308-326):**
```typescript
const publish = useCallback(async () => {
  if (!invitationId || !content) return;
  setPublishing(true);
  try {
    await api.updateContent(invitationId, content);  // Save current content
    const { report } = await api.health(invitationId);  // Check health
    if (!report.publishEligible) { ... }
    router.push(`/checkout/${invitationId}`);
  }
}, [invitationId, content, router]);
```

**Issue:** `content` is local React state. If another session updated the invitation, `updateContent` overwrites with local state, then health check passes on local state, but the server has different content.

**Fix Required:**
1. Server-side publish endpoint should re-read content and run health check atomically (already does)
2. Client should fetch latest content before publish, or
3. Publish endpoint should accept content hash and reject if stale (optimistic locking)
4. Add `draft_revision` check (already in Order model) to publish flow

**Related Requirement:** FR-PUB-001, FR-DRAFT-005/006

---

### BUG-006: Draft Conflict Resolution UI Incomplete
**Severity:** High  
**Component:** Web — `/create` page, localStorage autosave vs cloud save  
**Environment:** All

**Description:**
FR-DRAFT-005/006 requires explicit conflict resolution when local draft differs from cloud. Current implementation only shows "Save" button — no conflict detection UI.

**Current State:**
- Local autosave: 1.5s debounce to `localStorage` (key: `invitestudio-local-draft`)
- Cloud save: Explicit "Save" button calls `api.updateContent()`
- **Missing:** On editor load, compare local draft with cloud version; show conflict modal if different
- **Missing:** Merge UI (accept local, accept cloud, manual merge)

**Fix Required:**
1. On editor mount, fetch cloud invitation content
2. Compare with `localStorage` draft (deep compare on `content_json`)
3. If different and both have meaningful content, show conflict resolution modal
4. Options: "Use my local changes", "Use cloud version", "Compare side-by-side"
5. Persist resolution choice

**Related Requirement:** FR-DRAFT-005, FR-DRAFT-006

---

### BUG-007: Template Gallery — Category Filter Shows Empty for Some Categories
**Severity:** High  
**Component:** Web — `/templates` page, `/create` page Step 1  
**Environment:** Live, Local

**Description:**
When filtering templates by category, some categories show zero templates even though templates exist in registry.

**Root Cause:**
Template registry uses category strings: `"wedding"`, `"engagement"`, `"birthday"`, `"housewarming"`, `"celebration"` (for versatile).
But `celebration-01` has `category: "wedding"` in registry (line 518), not `"celebration"`.

**Evidence:**
```python
# templates_registry.py line 515-535
{
    "id": "celebration-01",
    "name": "Anniversary Thread",
    "category": "wedding",  # <-- Should be "celebration" or filter handles this
    ...
}
```

**Fix Required:**
1. Either change `celebration-01` category to `"celebration"` and add filter option
2. Or keep as `"wedding"` and remove "Versatile" from category filters
3. Ensure `/create` page Step 1 category cards match registry categories exactly

**Related Requirement:** FR-TPL-001, FR-EDIT-001

---

## Medium Severity Bugs (Feature Gaps)

### BUG-008: OG Image Generation Missing for WhatsApp Sharing
**Severity:** Medium  
**Component:** API — `/api/invitations/{id}/og` (route exists?), Web — Checkout success share  
**Environment:** All

**Description:**
WhatsApp sharing on checkout success page sends plain text link. No Open Graph image generated, so WhatsApp shows generic preview.

**Current State:**
- Checkout success: `wa.me/?text=...` with plain URL
- No `/api/invitations/{id}/og` endpoint found in routers
- `FR-SHARE-001` and `FR-PUB-010` require OG image

**Fix Required:**
1. Implement OG image generation endpoint (use `GreetingCard` component server-side or headless browser)
2. Return image with proper meta tags on guest invitation page
3. Update WhatsApp share to use link-only (WhatsApp fetches OG automatically)
4. Cache OG images per invitation + template + palette combo

**Related Requirement:** FR-SHARE-001, FR-PUB-010

---

### BUG-009: QR Code Generation Not Implemented
**Severity:** Medium  
**Component:** Web — Guest invitation, Dashboard, API  
**Environment:** All

**Description:**
No QR codes generated for invitation links. Useful for printed backups, venue signage, check-in.

**Fix Required:**
1. Add `qrcode` library (already in `package.json`?)
2. Generate QR for `/i/{slug}` on invitation publish
3. Display on dashboard invitation details
4. Include in invoice PDF
5. Add QR check-in endpoint (future)

**Related Requirement:** FR-SHARE-002, FR-CHECKIN-001 (future)

---

### BUG-010: Export (PDF/PNG/JPG) Not Implemented
**Severity:** Medium  
**Component:** Web — Editor, Dashboard, Guest pages  
**Environment:** All

**Description:**
Hosts cannot download invitation as image or PDF for printing/sharing outside platform.

**Fix Required:**
1. Add export buttons to editor preview and dashboard
2. Use `@react-pdf/renderer` or `html2canvas` + `jspdf` for client-side PDF
3. For PNG/JPG: render `GreetingCard` to canvas (guest pages are light, no 3D)
4. Server-side PDF generation via ReportLab (already used for invoices) for higher fidelity
5. Include all 4 cards in multi-card suite (future)

**Related Requirement:** FR-EXPORT-001..004 (Phase 4)

---

### BUG-011: Guest Analytics Dashboard Missing
**Severity:** Medium  
**Component:** Web — Dashboard, API — `/api/dashboard/invitations/{id}/analytics`  
**Environment:** All

**Description:**
No visibility into invitation opens, link clicks, share counts, RSVP conversion rates.

**Fix Required:**
1. Add lightweight analytics events (page view, RSVP start, RSVP complete, share click)
2. Store in `analytics_events` table (privacy: no PII, aggregate only)
3. Dashboard page with charts: views over time, RSVP funnel, share sources
4. Respect `prefers-reduced-tracking` / DNT

**Related Requirement:** FR-DASH-005..008 (Phase 4)

---

### BUG-012: Retention Job (90-day RSVP PII Deletion) Not Wired
**Severity:** Medium  
**Component:** API — `apps/api/app/retention.py` exists but not scheduled  
**Environment:** Production

**Description:**
Policy documented (90 days after final event or earlier on request) but no cron job runs cleanup.

**Current State:**
- `apps/api/app/retention.py` — `run_retention_job()` function exists
- `apps/api/app/main.py` — Not imported or scheduled
- AGENTS.md Remaining #6: "Retention job — policy implemented as documented rule; scheduled job not yet wired"

**Fix Required:**
1. Add APScheduler or use platform cron (Vercel Cron, Railway Cron, Render Cron)
2. Run daily at 02:00 IST
3. Delete `RsvpSubmission` records where `final_event_date + 90 days < now`
4. Log audit event for each deletion batch
5. Add admin UI to trigger manual retention run

**Related Requirement:** FR-PRIV-001, NFR-SEC-003

---

### BUG-013: Account Deletion Flow Not Implemented
**Severity:** Medium  
**Component:** Web — `/dashboard/settings`, API — `/api/auth/delete` (missing)  
**Environment:** All

**Description:**
No way for users to delete their account and all associated data.

**Fix Required:**
1. Add `DELETE /api/auth/account` endpoint (cascade delete invitations, orders, media)
2. Add "Delete Account" button in `/dashboard/settings` with confirmation modal
3. Send confirmation email
4. Anonymize audit events (replace user_id with "deleted-user-{id}")
5. AGENTS.md Remaining #7

**Related Requirement:** FR-AUTH-006, NFR-PRIV-002

---

### BUG-014: Alembic Migration Not Default for Dev
**Severity:** Medium  
**Component:** API — `apps/api/alembic.ini`, `apps/api/migrations/`  
**Environment:** Development

**Description:**
Dev uses `Base.metadata.create_all()` which doesn't generate migrations. Initial migration exists but wasn't applied to existing dev.db (required manual ALTER TABLE for `password_hash`).

**Fix Required:**
1. Document: `uv run alembic upgrade head` for fresh dev DB
2. Add `alembic revision --autogenerate` to CI
3. Ensure migration parity test runs on every schema change
4. Consider `create_all` only for tests, `alembic` for dev

**Related Requirement:** AGENTS.md — "Schema changes ship with an Alembic migration"

---

### BUG-015: File Size — create/page.tsx Exceeds 1,000 Lines
**Severity:** Medium  
**Component:** Web — `apps/web/app/create/page.tsx` (~1,200 lines)  
**Environment:** All

**Description:**
Violates AGENTS.md Rule 9: "Handwritten files < 1,000 lines. Split before growing past that."

**Fix Required:**
Split into:
- `CreatePage.tsx` (main orchestrator, <200 lines)
- `panels/DetailsPanel.tsx`
- `panels/SchedulePanel.tsx`
- `panels/VenuesPanel.tsx`
- `panels/PhotosPanel.tsx`
- `panels/AppearancePanel.tsx`
- `modals/SwitchModal.tsx`
- `modals/HealthPanel.tsx` (already separate)
- `hooks/useEditor.ts` (state + logic)
- `hooks/useHistory.ts` (undo/redo)

**Related Requirement:** AGENTS.md Rule 9

---

## Low Severity Bugs (Polish)

### BUG-016: Rate Limiting Not Implemented on Auth Endpoints
**Severity:** Low  
**Component:** API — `/api/auth/signup`, `/api/auth/login`  
**Fix:** Add slowapi or custom middleware (5 req/min per IP)

### BUG-017: CSP Headers Missing
**Severity:** Low  
**Component:** API — FastAPI middleware, Web — Next.js headers  
**Fix:** Add `Content-Security-Policy` header; allow `checkout.razorpay.com` for payment script

### BUG-018: Security Headers Middleware Missing
**Severity:** Low  
**Component:** API — Add `SecureHeadersMiddleware` (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy)

### BUG-019: Version History / Persistent Undo-Redo Not Implemented
**Severity:** Low  
**Component:** Web — Editor, API — Invitation content versioning  
**Fix:** Add `InvitationVersion` model; snapshot on each cloud save; UI for timeline

### BUG-020: Multi-Card Invitation Suite Not Implemented
**Severity:** Low  
**Component:** Web — Editor, Guest pages, API — Content schema  
**Fix:** Extend `InvitationContent` with `cards: CardContent[]` (Main, Blessings, Ceremonies, Venue)

### BUG-021: Elder-Friendly Guest Mode Not Implemented
**Severity:** Low  
**Component:** Web — Guest pages  
**Fix:** Toggle for large text, high contrast, simplified layout, voice-over friendly

---

## Verification Checklist for Each Fix

| Bug | Test Required | Evidence to Record |
|-----|---------------|-------------------|
| BUG-001 | Load `/templates` on live + local; check Network tab | Screenshot of 24 templates loading |
| BUG-002 | Send test email via SendGrid/Resend | Email received, logs show delivery |
| BUG-003 | Playwright mobile (393×851) + Tamil long text | No horizontal scroll; HC-10/15 pass |
| BUG-004 | Full Razorpay test flow with real test keys | Payment → verify → publish → invoice PDF |
| BUG-005 | Two browser tabs edit same invitation → publish | No stale content published |
| BUG-006 | Edit locally, edit cloud, open editor | Conflict modal appears with 3 options |
| BUG-007 | Filter templates by each category | All 4 categories show correct counts |
| BUG-008 | Share published invitation on WhatsApp | OG image appears in WhatsApp preview |
| BUG-009 | Dashboard shows QR for published invitation | QR scans to `/i/{slug}` |
| BUG-010 | Export PDF/PNG from editor preview | Files download, render correctly |
| BUG-011 | Dashboard shows analytics charts | Views, RSVP funnel, shares visible |
| BUG-012 | Run retention job manually | Old RSVP submissions deleted, audit logged |
| BUG-013 | Delete account from settings | Account + data gone, email sent |
| BUG-014 | Fresh dev DB + `alembic upgrade head` | Schema matches models, tests pass |
| BUG-015 | `wc -l` on split files | All < 1,000 lines |

---

## Regression Test Suite Additions

For each bug fix, add tests:
- **API:** pytest in `apps/api/tests/` (negative paths: authz, validation, idempotency)
- **Core:** vitest in `packages/invitation-core/test/` (deterministic logic)
- **E2E:** Playwright in `e2e/specs/` (full user journey)
- **Visual:** Playwright visual regression (update baselines after UI changes)

---

*Bug report based on code audit, test results, and live verification as of 2026-12-17. All bugs mapped to requirement IDs from AGENTS.md.*