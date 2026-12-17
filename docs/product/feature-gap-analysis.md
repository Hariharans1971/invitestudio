# Feature Gap Analysis — InviteStudio

**Date:** 2026-12-17  
**Baseline:** Current MVP (Phase 03C complete per PROJECT_STATUS.md)  
**Target:** Complete digital invitation, event management, RSVP & guest engagement platform  
**Method:** Competitor analysis + AGENTS.md roadmap + user feedback synthesis

---

## Gap Classification Framework

| Category | Description | Priority |
|----------|-------------|----------|
| **Foundation** | Bug fixes, stability, core UX polish | P0 — Block release |
| **Differentiator Deepening** | Enhance 3 unique moats (Health Check, Template Switching, Family RSVP) | P1 — Competitive advantage |
| **Parity** | Features competitors have that we lack (export, analytics, QR) | P2 — Expected by users |
| **Expansion** | New occasion categories, templates, advanced features | P3 — Growth |
| **Platform** | Planner workspace, admin, API ecosystem | P4 — Business expansion |

---

## Current State vs. Target State

### 1. Occasion Categories & Templates

| Metric | Current | Target (MVP+) | Gap |
|--------|---------|---------------|-----|
| **Categories** | 4 (Wedding, Engagement, Birthday, Housewarming) | 10+ (add Anniversary, Baby Shower, Religious, Corporate, Retirement, Graduation, Naming Ceremony, Farewell) | +6 categories |
| **Templates Total** | 24 | 80+ (8 per category avg) | +56 templates |
| **Templates per Category** | Wedding: 7, Engagement: 5, Birthday: 7, Housewarming: 5 | Min 8 per category | Uneven distribution |
| **Versatile Templates** | 1 (Anniversary Thread) | 5+ (cross-category) | +4 |
| **Tamil-Ready** | 100% | 100% | Maintained |

**Template Expansion Plan:**
| Category | Current | Target | New Templates Needed |
|----------|---------|--------|---------------------|
| Wedding | 7 | 10 | +3 (Christian minimal, Muslim nikah, Sikh anand karaj, destination) |
| Engagement | 5 | 8 | +3 (Ring ceremony, Gol dhana, modern photo-led, minimal) |
| Birthday | 7 | 10 | +3 (1st birthday, 50th/60th milestone, teen, surprise) |
| Housewarming | 5 | 8 | +3 (Grihapravesam traditional, apartment modern, office, vastu) |
| **Anniversary** | 0 | 8 | +8 (Silver, Golden, Diamond, Paper, Cotton, Wood, Modern, Photo) |
| **Baby Shower** | 0 | 6 | +6 (Seemantham, Godh bharai, modern, minimal, photo, twins) |
| **Religious** | 0 | 6 | +6 (Upanayanam, Bar/Bat Mitzvah, Baptism, Akhand Path, Homa, Generic) |
| **Corporate** | 0 | 6 | +6 (Conference, Product launch, Awards, Retirement, Holiday, Team) |
| **Retirement** | 0 | 4 | +4 (Formal, Casual, Milestone, Video tribute) |
| **Naming Ceremony** | 0 | 4 | +4 (Namakaranam, Cradle ceremony, Modern, Minimal) |

---

### 2. Invitation Editor

| Feature | Current | Target | Gap | Priority |
|---------|---------|--------|-----|----------|
| **Bilingual Fields** | ✅ All fields | ✅ All fields | — | — |
| **Auto-fill Samples** | ✅ Context-aware | ✅ + AI-assisted wording | AI wording | P3 |
| **Smart Complete** | ✅ Basic | ✅ + Cultural defaults | Cultural intelligence | P2 |
| **Template Switching** | ✅ Content-preserving | ✅ + Visual diff preview | Diff preview | P2 |
| **Undo/Redo** | ✅ In-session (700ms) | ✅ Persistent + Version history | Persistence | P2 |
| **Autosave** | ✅ Local (1.5s) + Cloud (explicit) | ✅ + Conflict resolution UI | Conflict UI | P1 |
| **Version History** | ❌ | ✅ Timeline with restore | Full feature | P2 |
| **Multi-Card Suite** | ❌ | ✅ 4 cards (Main, Blessings, Ceremonies, Venue) | Full feature | P2 |
| **Export (PDF/PNG/JPG)** | ❌ | ✅ All formats, print-ready | Full feature | P1 |
| **Custom Palettes** | ❌ Curated only | ❌ (By design — AGENTS.md) | — | — |
| **Custom Typography** | ❌ Curated pairs | ❌ (By design) | — | — |
| **Drag-Drop Layout** | ❌ | ❌ (Deferred — freeform canvas) | — | — |
| **Photo Editor** | ❌ | ✅ Crop, filter, focus point | Basic editor | P3 |
| **Video Support** | ❌ | ❌ (Deferred) | — | — |
| **Music/Audio** | ❌ | ❌ (Deferred) | — | — |

---

### 3. Publishing & Commerce

| Feature | Current | Target | Gap | Priority |
|---------|---------|--------|-----|----------|
| **One-Time ₹99** | ✅ Test mode | ✅ Live + Test | Live keys | P0 |
| **Server-Authoritative Price** | ✅ | ✅ | — | — |
| **Idempotent Settlement** | ✅ | ✅ | — | — |
| **Paid-Unpublished Recovery** | ✅ | ✅ | — | — |
| **Invoice PDF (Test)** | ✅ Tamil + ReportLab | ✅ Live invoice + Regeneration | Live mode | P0 |
| **OG Image for WhatsApp** | ❌ | ✅ Auto-generated | Full feature | P1 |
| **QR Code Generation** | ❌ | ✅ On publish + dashboard | Full feature | P1 |
| **Password Protection** | ✅ 8-64 chars | ✅ + Hint question | Enhancement | P3 |
| **Custom Domain** | ❌ Deferred | ❌ Deferred | — | — |
| **Bulk Publishing** | ❌ | ✅ Multi-invitation discount | Future | P4 |
| **Gift/Coupon Codes** | ❌ | ✅ Promotional | Future | P4 |

---

### 4. Guest Experience & RSVP

| Feature | Current | Target | Gap | Priority |
|---------|---------|--------|-----|----------|
| **No Guest Accounts** | ✅ | ✅ | — | — |
| **Family RSVP (≤12)** | ✅ Per-ceremony | ✅ + Meal preferences | Meal prefs | P2 |
| **Per-Ceremony Attendance** | ✅ | ✅ | — | — |
| **Token-Based Edit** | ✅ Unique per submission | ✅ + Expiry notification | Enhancement | P3 |
| **Cross-Device Dup Warning** | ✅ Name-match | ✅ + Device fingerprint (opt-in) | Enhancement | P3 |
| **No Pending Counts** | ✅ Privacy by design | ✅ | — | — |
| **Tamil/English Toggle** | ✅ Live | ✅ | — | — |
| **Text-First Mode** | ✅ Accessibility | ✅ + Screen reader optimized | Enhancement | P2 |
| **Reduced Motion** | ✅ Full | ✅ | — | — |
| **Live Countdown** | ✅ 4-unit (D/H/M/S) | ✅ + Timezone auto-detect | Enhancement | P3 |
| **Calendar Actions** | ✅ .ics + Google | ✅ + Outlook, Apple | Enhancement | P3 |
| **Maps Integration** | ✅ Google Maps links | ✅ + Embedded map preview | Embedded map | P2 |
| **Guest Wishes** | ✅ Optional | ✅ + Moderation queue | Moderation | P3 |
| **Guest Photos** | ❌ | ✅ Upload to album | Full feature | P2 |
| **Digital Guestbook** | ❌ | ✅ Messages + photos | Full feature | P2 |
| **QR Check-In** | ❌ | ✅ Host mobile scanner | Full feature | P2 |
| **Elder-Friendly Mode** | ❌ | ✅ Large text, high contrast, voice | Full feature | P2 |
| **RSVP Reminders** | ❌ Deferred | ❌ Deferred (email/WhatsApp) | — | — |
| **Individual Guest Links** | ❌ Deferred (privacy) | ❌ Deferred | — | — |
| **Private Ceremonies** | ❌ | ✅ Per-ceremony visibility | Full feature | P2 |

---

### 5. Host Dashboard & Analytics

| Feature | Current | Target | Gap | Priority |
|---------|---------|--------|-----|----------|
| **Invitation List + Filters** | ✅ | ✅ + Tags/folders | Enhancement | P3 |
| **Response List** | ✅ | ✅ + Search/filter | Enhancement | P3 |
| **Per-Ceremony Headcounts** | ✅ | ✅ + Meal breakdown | Meal prefs | P2 |
| **Total Unique Attendees** | ✅ | ✅ | — | — |
| **CSV Export** | ✅ Bilingual headers | ✅ + Excel, Google Sheets sync | Enhancement | P3 |
| **Duplicate Flag** | ✅ Name-match warning | ✅ + Merge suggestions | Enhancement | P3 |
| **Order/Invoice History** | ✅ | ✅ | — | — |
| **Invoice Regeneration** | ✅ Versioned | ✅ | — | — |
| **Guest Analytics** | ❌ | ✅ Views, Opens, Shares, Conversion | Full feature | P1 |
| **Share Analytics** | ❌ | ✅ WhatsApp, Link, QR scans | Full feature | P2 |
| **RSVP Funnel** | ❌ | ✅ Started → Completed → Edited | Full feature | P2 |
| **Real-time Updates** | ❌ | ✅ WebSocket/SSE for live RSVP | Full feature | P3 |
| **Export Guest List** | ✅ CSV | ✅ + VCF (contacts), Excel | Enhancement | P3 |
| **Seating Chart** | ❌ Deferred | ❌ Deferred | — | — |
| **Meal Summary** | ❌ | ✅ Per-ceremony + dietary | With meal prefs | P2 |

---

### 6. Event Management (Advanced)

| Feature | Current | Target | Gap | Priority |
|---------|---------|--------|-----|----------|
| **Multi-Event Dashboard** | ✅ | ✅ | — | — |
| **Ceremony Visibility Rules** | ❌ | ✅ Private/public per ceremony | Full feature | P2 |
| **Meal Preferences** | ❌ | ✅ Per-ceremony, per-guest | Full feature | P2 |
| **Guest Import (CSV/Contacts)** | ❌ | ✅ CSV + Google Contacts + Phone | Full feature | P1 |
| **Group Messaging** | ❌ | ✅ WhatsApp Broadcast + Email | Full feature | P2 |
| **Scheduled Reminders** | ❌ Deferred | ❌ Deferred | — | — |
| **Timeline/Checklist** | ❌ Deferred | ❌ Deferred | — | — |
| **Budget Tracking** | ❌ Deferred | ❌ Deferred | — | — |
| **Vendor Management** | ❌ Deferred | ❌ Deferred | — | — |
| **Planner Workspace** | ❌ | ✅ Multi-client, team, templates | Full feature | P4 |
| **Admin Dashboard** | API-only | ✅ Web UI + RBAC | Full feature | P3 |

---

### 7. Sharing & Distribution

| Feature | Current | Target | Gap | Priority |
|---------|---------|--------|-----|----------|
| **WhatsApp Share** | ✅ Text + Link | ✅ + OG Image | OG Image | P1 |
| **QR Code** | ❌ | ✅ On invite, dashboard, invoice | Full feature | P1 |
| **Email Sending** | ❌ (OTP infra only) | ✅ Transactional + Bulk | Full feature | P1 |
| **SMS/WhatsApp API** | ❌ Deferred | ❌ Deferred | — | — |
| **Social Preview** | ❌ | ✅ OG + Twitter Cards | With OG | P1 |
| **Link Shortener** | ❌ | ✅ Branded short links | Enhancement | P3 |
| **UTM Tracking** | ❌ | ✅ Auto-append on shares | Enhancement | P3 |

---

### 8. Post-Event

| Feature | Current | Target | Gap | Priority |
|---------|---------|--------|-----|----------|
| **Thank-You Cards** | ❌ | ✅ Auto-generate from template | Full feature | P3 |
| **Photo Albums** | ❌ | ✅ Guest uploads + Host curation | Full feature | P2 |
| **Digital Guestbook** | ❌ | ✅ Messages + photos + export | Full feature | P2 |
| **Memory Pages** | ❌ Deferred | ❌ Deferred | — | — |
| **Video Highlights** | ❌ | ❌ Deferred | — | — |
| **Anniversary Reminders** | ❌ | ✅ Yearly auto-generate | Future | P4 |

---

## Gap Prioritization Matrix

| Priority | Features | Count | Effort | Impact |
|----------|----------|-------|--------|--------|
| **P0 (Foundation)** | Live Razorpay, Template gallery fix, Email OTP infra, Mobile overflow | 4 | Medium | Critical |
| **P1 (Differentiator Deepening)** | Health Check enhancements, Template Switch diff preview, Family RSVP meal prefs, Conflict resolution UI, OG Image, QR Code, Guest Import, Email sending | 8 | High | High |
| **P2 (Parity)** | Export (PDF/PNG/JPG), Multi-Card Suite, Guest Photos, Digital Guestbook, QR Check-In, Elder Mode, Private Ceremonies, Meal Preferences, Ceremony Visibility, Maps Embed, Analytics (Views/Shares/RSVP Funnel), Version History | 12 | High | High |
| **P3 (Expansion)** | 6 new categories + 56 templates, AI Wording, Thank-You Cards, Photo Albums, Tags/Folders, Real-time Updates, Link Shortener, UTM Tracking | 8 | Very High | Medium |
| **P4 (Platform)** | Planner Workspace, Admin Web UI, Bulk Publishing, Coupon Codes, Anniversary Reminders | 5 | Very High | Long-term |

---

## Dependency Graph

```
P0: Live Razorpay
    ↓
P0: Template Gallery Fix → P1: OG Image → P2: Analytics
    ↓
P0: Email OTP Infra → P1: Guest Import + Email Sending → P2: Group Messaging
    ↓
P0: Mobile Overflow Fix → P2: Elder Mode + Text-First Enhancement
    ↓
P1: Conflict Resolution UI → P2: Version History
    ↓
P1: Template Switch Diff Preview → P2: Multi-Card Suite
    ↓
P1: Health Check Enhancements → P2: Private Ceremonies + Meal Prefs
    ↓
P3: New Categories/Templates (independent, parallel)
    ↓
P3: AI Wording (needs template corpus)
    ↓
P4: Planner Workspace (needs multi-event, team, client mgmt)
    ↓
P4: Admin Web UI (needs admin API + RBAC)
```

---

## Resource Estimation

| Phase | Features | Dev Weeks | Design Weeks | QA Weeks |
|-------|----------|-----------|--------------|----------|
| **Phase 2: Bug Fixes** | 4 P0 bugs | 2 | 0.5 | 1 |
| **Phase 3: Design Systems** | 4 systems + tokens | 3 | 4 | 1 |
| **Phase 4a: Differentiator Deepening** | 8 P1 features | 6 | 2 | 2 |
| **Phase 4b: Parity Features** | 12 P2 features | 10 | 3 | 3 |
| **Phase 4c: Expansion** | 8 P3 features | 12 | 4 | 3 |
| **Phase 4d: Platform** | 5 P4 features | 16 | 4 | 4 |
| **Total** | **37 features** | **~49 weeks** | **~17.5 weeks** | **~14 weeks** |

---

## Success Metrics per Phase

| Phase | Metric | Target |
|-------|--------|--------|
| **Phase 2** | Zero critical bugs; all 3 servers healthy; live Razorpay verified | 100% |
| **Phase 3** | 4 design systems documented; 80+ templates; Lighthouse ≥90 mobile | 4/4, 80+, ≥90 |
| **Phase 4a** | Health Check catches 95% of issues pre-publish; Template Switch used >30% of edits; Family RSVP meal prefs adopted >20% | >95%, >30%, >20% |
| **Phase 4b** | Export used >40% of publishes; Guest photos >10% of events; Analytics dashboard daily active >50% of hosts | >40%, >10%, >50% |
| **Phase 4c** | New categories = 40% of new invitations; Template count >100 | >40%, >100 |
| **Phase 4d** | Planner workspace: 10+ planners onboarded; Admin UI: 100% admin tasks web-accessible | 10+, 100% |

---

*Gap analysis derived from competitor audit, AGENTS.md roadmap, and current codebase state as of 2026-12-17.*