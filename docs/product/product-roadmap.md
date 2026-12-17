# Product Roadmap — InviteStudio

**Date:** 2026-12-17  
**Vision:** The definitive Tamil-first digital invitation platform for Indian celebrations — where every invitation is a living, healthy, shareable experience.  
**Horizon:** 12 months (4 quarters) to v1.0 "General Availability"

---

## Roadmap Overview

| Quarter | Theme | Focus | Key Deliverables |
|---------|-------|-------|------------------|
| **Q1 2027** | **Foundation & Polish** | Zero critical bugs, live payments, design system v1 | Live Razorpay, 4 design systems, 80+ templates, OG/QR |
| **Q2 2027** | **Differentiator Deepening** | Health Check v2, Smart Switch v2, Family RSVP v2 | Meal prefs, private ceremonies, version history, export |
| **Q3 2027** | **Parity & Expansion** | Guest analytics, photo albums, guest import, elder mode | Analytics dashboard, guest photos, CSV import, accessibility |
| **Q4 2027** | **Platform & Scale** | Planner workspace, admin UI, multi-language, API | Team workspaces, RBAC, public API, marketplace prep |

---

## Q1 2027 — Foundation & Polish (Weeks 1-12)

### Sprint 1-2: Critical Bug Fixes (Phase 2)
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Fix template gallery on live (BUG-001) | Frontend | 3 | `/templates` shows 24 templates on Vercel |
| Implement SendGrid/Resend email provider (BUG-002) | Backend | 5 | Transactional emails send in staging |
| Fix mobile Tamil overflow (BUG-003) | Frontend | 3 | Playwright mobile: no horizontal scroll, HC-10/15 pass |
| Verify Razorpay test-mode end-to-end (BUG-004) | Full-stack | 5 | Real test keys → payment → publish → invoice PDF |
| Fix publish race condition (BUG-005) | Backend | 2 | Atomic publish with content hash validation |
| Implement draft conflict resolution UI (BUG-006) | Frontend | 4 | Conflict modal with 3 options on editor load |
| Fix category filter template counts (BUG-007) | Backend | 1 | All 4 categories show correct template counts |

### Sprint 3-4: Design System v1 (Phase 3)
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Define 4 design systems: Tamil Heritage, Modern Editorial, Joyful Celebrations, Royal Luxury | Design | 10 | Design spec docs with colors, typography, spacing, motion |
| Implement design system tokens (extend `packages/tokens`) | Frontend | 5 | 4 theme packs switchable in editor |
| Create 56 new templates across 6 new categories | Design + Frontend | 15 | 80+ templates total, all Tamil-ready |
| Split `create/page.tsx` into panel components (BUG-015) | Frontend | 5 | All files < 1,000 lines |
| Implement OG image generation (BUG-008) | Full-stack | 5 | WhatsApp shows custom OG image |
| Implement QR code generation (BUG-009) | Frontend | 3 | QR on invitation, dashboard, invoice |

### Sprint 5-6: Export & Core Parity
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Implement PDF/PNG/JPG export (BUG-010) | Frontend | 5 | Export buttons in editor + dashboard; files render correctly |
| Add rate limiting to auth endpoints (BUG-016) | Backend | 2 | 5 req/min per IP enforced |
| Add CSP + security headers (BUG-017, BUG-018) | Backend | 2 | Security headers present on all responses |
| Wire retention job with cron (BUG-012) | Backend | 2 | Daily job runs, deletes old RSVP PII, logs audit |
| Implement account deletion flow (BUG-013) | Full-stack | 3 | "Delete Account" in settings → cascade delete + email |
| Make Alembic default for dev (BUG-014) | Backend | 2 | `alembic upgrade head` works for fresh dev DB |

### Q1 Milestone: **v0.9 "Design System Release"**
- ✅ All critical bugs fixed
- ✅ 4 design systems live with 80+ templates
- ✅ Live Razorpay verified
- ✅ OG images + QR codes working
- ✅ Export (PDF/PNG/JPG) functional
- ✅ Lighthouse mobile ≥ 90 on guest pages
- ✅ Playwright E2E: 100% pass on full journey

---

## Q2 2027 — Differentiator Deepening (Weeks 13-24)

### Sprint 7-8: Health Check v2 & Template Switch v2
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Health Check: Add cultural validation rules (auspicious dates, Tamil naming conventions) | Backend | 5 | HC-18..HC-22 implemented + tested |
| Health Check: Real-time preview measurement (Web Workers) | Frontend | 5 | HC-10/15/17 measured without blocking UI |
| Template Switch: Visual diff preview (side-by-side) | Frontend | 5 | Modal shows before/after with highlighted changes |
| Template Switch: Preserve more content types (photos, wishes, custom fields) | Backend | 3 | `applySwitch` preserves 100% of content |
| Health Check: Server-side Tamil overflow measurement (headless) | Backend | 5 | HC-10/15 run on server at publish |

### Sprint 9-10: Family RSVP v2 & Private Ceremonies
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Meal preferences per ceremony (veg/non-veg/custom) | Full-stack | 5 | RSVP form + dashboard breakdown + CSV |
| Private ceremony visibility (host-only, family-only, public) | Full-stack | 5 | Per-ceremony toggle; guest page respects rules |
| Guest import from CSV (names, phones, emails, family groups) | Full-stack | 5 | CSV upload → preview → import → family grouping |
| Guest import from Google Contacts / Phone (Web Share API) | Frontend | 3 | "Import from Contacts" button works on mobile |
| Duplicate detection: Merge suggestions (not just warnings) | Frontend | 3 | Dashboard shows "Merge these?" with preview |

### Sprint 11-12: Version History & Multi-Card Suite
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Persistent version history (snapshot on cloud save) | Backend | 5 | `InvitationVersion` model; timeline UI in editor |
| Persistent undo/redo across sessions | Frontend | 3 | History loads from versions; 50+ steps |
| Multi-Card Suite: 4 cards (Main, Blessings, Ceremonies, Venue) | Full-stack | 8 | Editor: card navigator; Guest: swipe/tab between cards |
| Multi-Card: Each card has independent template/palette | Frontend | 5 | Card-level appearance settings |
| Multi-Card: PDF export includes all 4 cards | Frontend | 2 | Single PDF with 4 pages |

### Q2 Milestone: **v0.95 "Deepening Release"**
- ✅ Health Check v2 with cultural intelligence
- ✅ Template Switch with visual diff
- ✅ Family RSVP with meal prefs + private ceremonies
- ✅ Guest import (CSV + Contacts)
- ✅ Version history + persistent undo/redo
- ✅ Multi-Card Suite (4 cards) functional
- ✅ Playwright E2E: All new flows covered

---

## Q3 2027 — Parity & Expansion (Weeks 25-36)

### Sprint 13-14: Guest Analytics & Engagement
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Lightweight analytics events (view, share, RSVP start/complete) | Backend | 3 | `analytics_events` table; privacy-compliant |
| Dashboard Analytics page: Views over time, RSVP funnel, Share sources | Frontend | 5 | Charts with date range, export CSV |
| Real-time RSVP updates (Server-Sent Events) | Full-stack | 5 | Dashboard updates without refresh |
| WhatsApp share tracking (UTM + click detection) | Frontend | 3 | Analytics shows WhatsApp vs direct vs QR |

### Sprint 15-16: Guest Photos & Digital Guestbook
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Guest photo upload (moderated, max 5MB, auto-compress) | Full-stack | 5 | RSVP confirmation page → "Add photo" → moderation queue |
| Host photo moderation dashboard | Frontend | 3 | Approve/reject; bulk actions |
| Digital Guestbook: Messages + photos displayed on invitation | Frontend | 5 | Guest page "Guestbook" tab; infinite scroll |
| Guestbook export (PDF + JSON) | Backend | 2 | Dashboard → "Download Guestbook" |

### Sprint 17-18: Elder-Friendly Mode & Accessibility
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Elder Mode toggle: Large text (1.5x), High contrast, Simplified layout | Frontend | 5 | Guest page header toggle; persists in localStorage |
| Voice-over optimization (ARIA live regions, landmarks) | Frontend | 3 | Screen reader test passes on all guest pages |
| Reduced-data mode (no images, text-only) | Frontend | 2 | Toggle in guest controls |
| Tamil TTS-friendly text (phonetic hints for screen readers) | Frontend | 3 | `lang="ta"` + phonetic annotations where needed |

### Sprint 19-20: New Categories & Templates (Batch 2)
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Add Corporate category (6 templates) | Design + Frontend | 5 | Conference, Launch, Awards, Retirement, Holiday, Team |
| Add Retirement category (4 templates) | Design + Frontend | 3 | Formal, Casual, Milestone, Video Tribute |
| Add Naming Ceremony category (4 templates) | Design + Frontend | 3 | Namakaranam, Cradle, Modern, Minimal |
| Add Graduation category (4 templates) | Design + Frontend | 3 | School, College, Professional, Minimal |

### Q3 Milestone: **v1.0 "General Availability"**
- ✅ Guest analytics dashboard live
- ✅ Guest photos + digital guestbook
- ✅ Elder-friendly mode + accessibility excellence
- ✅ 10 occasion categories, 100+ templates
- ✅ Real-time dashboard updates
- ✅ All P0-P2 gaps closed
- ✅ Load tested: 10K concurrent guests, 1K concurrent editors

---

## Q4 2027 — Platform & Scale (Weeks 37-48)

### Sprint 21-22: Professional Event Planner Workspace
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Planner role (manages multiple clients) | Backend | 5 | `User.role: 'planner' | 'host' | 'admin'` |
| Client workspace (planner creates invitations on behalf of clients) | Full-stack | 8 | Planner dashboard → client list → create/edit as client |
| Team collaboration (planner + assistants, shared drafts) | Full-stack | 8 | Invite team members; real-time co-editing (operational transform) |
| Template library management (planner creates org templates) | Frontend | 5 | "My Templates" section; duplicate to client account |
| White-label options (planner branding on guest pages) | Full-stack | 5 | Custom logo, footer text, colors per planner |

### Sprint 23-24: Admin Dashboard & RBAC
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Admin Web UI (React) for all admin API endpoints | Frontend | 8 | Orders, Reports, Audit Log, Invoices, Users management |
| Role-Based Access Control (admin, support, finance, security) | Backend | 5 | Fine-grained permissions; audit trail |
| Content moderation queue (reported invitations, guest photos) | Full-stack | 5 | Admin reviews → unpublish/dismiss with reason |
| System health dashboard (API latency, error rates, queue depths) | Frontend | 3 | Real-time metrics; alerting hooks |

### Sprint 25-26: Public API & Integration Prep
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Public API v1 (REST) for invitation CRUD, RSVP webhooks | Backend | 10 | OpenAPI spec; API keys; rate limits; documentation |
| Webhook system for RSVP, publish, payment events | Backend | 5 | Retry with exponential backoff; signature verification |
| Zapier/Make/n8n integration templates | Frontend | 3 | Pre-built workflows for CRM, email, sheets |
| Developer portal (docs, sandbox, API key management) | Frontend | 5 | Self-serve API onboarding |

### Sprint 27-28: Internationalization & Scale
| Task | Owner | Days | Definition of Done |
|------|-------|------|-------------------|
| Hindi + 3 more Indian languages (Bengali, Telugu, Marathi) | Frontend | 10 | Font loading, translations, RTL support where needed |
| Currency localization (INR primary, USD/EUR for NRI) | Backend | 3 | Price in local currency; Razorpay International |
| Timezone-aware scheduling (guest sees local time) | Full-stack | 5 | IANA timezone per venue; auto-convert on guest page |
| Performance optimization (edge caching, image CDN, bundle splitting) | Frontend | 5 | Lighthouse ≥ 95; < 100ms TTFB on guest pages |

### Q4 Milestone: **v1.5 "Platform Release"**
- ✅ Planner workspace with team collaboration
- ✅ Admin Web UI with RBAC
- ✅ Public API v1 + webhooks + developer portal
- ✅ 5 Indian languages + multi-currency + timezone
- ✅ Enterprise-ready: SSO prep, audit compliance, SLA monitoring

---

## Release Cadence

| Release | Target Date | Type | Scope |
|---------|-------------|------|-------|
| v0.9 | End of Q1 2027 | Minor | Design systems, bug fixes, export |
| v0.95 | End of Q2 2027 | Minor | Deepening differentiators |
| v1.0 | End of Q3 2027 | **Major** | GA — All P0-P2 complete |
| v1.1 | End of Q4 2027 | Minor | Planner workspace, admin UI |
| v1.5 | End of Q4 2027 | Minor | Public API, i18n, scale |

**Patch releases:** Bi-weekly for bug fixes; hotfixes as needed.

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Razorpay live integration delays | Medium | High | Mock provider covers dev; parallel test integration; founder keys early |
| Template creation bandwidth (56 templates in Q1) | High | Medium | Design system components reusable; hire contract designer; stagger delivery |
| Tamil font rendering edge cases on low-end Android | Medium | High | Test on real devices (device farm); text-first fallback; `font-display: swap` |
| Guest analytics privacy compliance (DPDP Act India) | Low | High | Legal review; anonymize by default; opt-in for detailed tracking |
| Planner workspace scope creep | High | Medium | Strict MVP definition; defer white-label to v2.0 |
| Public API breaking changes | Medium | Medium | Versioned API (`/api/v1/`); deprecation policy; integration tests |
| Team scaling (hiring) | Medium | Medium | Document architecture (ADRs); onboard with pairing; clear ownership |

---

## Success Metrics (North Stars)

| Metric | Current (MVP) | v1.0 Target | v1.5 Target |
|--------|---------------|-------------|-------------|
| **Invitations Published** | ~100 (test) | 1,000/mo | 10,000/mo |
| **RSVP Conversion Rate** | N/A | >60% | >70% |
| **Template Switch Usage** | ~10% | >30% | >40% |
| **Health Check Pass Rate (pre-publish)** | ~40% | >80% | >90% |
| **Guest Page Lighthouse (Mobile)** | ~85 | ≥90 | ≥95 |
| **Dashboard Daily Active Hosts** | ~10 | >500 | >5,000 |
| **Planner Accounts** | 0 | 0 | >50 |
| **API Consumers** | 0 | 0 | >20 |
| **Languages Supported** | 2 (EN/TA) | 2 | 5 |
| **Templates** | 24 | 100+ | 150+ |

---

## Budget Allocation (Indicative)

| Category | Q1 | Q2 | Q3 | Q4 | Total |
|----------|----|----|----|----|-------|
| Engineering (2 FE, 2 BE, 1 Full-stack) | 60% | 60% | 60% | 60% | — |
| Design (1 Designer, 1 Contract) | 20% | 15% | 15% | 10% | — |
| QA/Testing (1 QA, automation) | 10% | 10% | 10% | 10% | — |
| Infrastructure (Vercel, Railway, DB, CDN) | 5% | 5% | 5% | 5% | — |
| Third-party (Razorpay, SendGrid, Analytics) | 5% | 5% | 5% | 5% | — |
| Buffer/Contingency | 10% | 10% | 10% | 10% | — |

---

## Go-to-Market Alignment

| Quarter | Marketing Milestone | Product Dependency |
|---------|---------------------|-------------------|
| Q1 | "Design System Launch" — showcase 4 visual languages | v0.9 design systems live |
| Q2 | "Smartest Invitation Editor" — Health Check + Switch + Family RSVP | v0.95 deepening complete |
| Q3 | "General Availability" — Public launch, press, partnerships | v1.0 GA |
| Q4 | "For Professionals" — Planner workspace, API ecosystem | v1.5 platform |

---

*Roadmap is a living document. Reviewed monthly. Priority adjustments require founder approval. All dates are targets, not commitments.*