# Phase E: Professional File Structure - Architecture Plan

**Goal:** Restructure `apps/web` and `apps/api` from functional groupings to **Domain-Driven Modules** to enforce clearer boundaries between Public, Authenticated Host, and Guest experiences.

## 🚀 Target Structure Principles
1.  **Separation of Concerns:** Public (Marketing/Guest) routes must not rely on authentication state; Host (Dashboard/Editor) routes must enforce it.
2.  **Domain Modules:** Components should live where their *domain* is handled, not just by feature (e.g., `components/guest/InvitationEnvelope.tsx` instead of `components/envelope/InvitationEnvelope.tsx`).
3.  **Server Authority:** All critical logic (Auth validation, Price check, Publish gate) must remain in `apps/api` or Next.js Server Components, not client-side state.

## 🗺️ Proposed `apps/web/app/` Structure
- `/`: Public Marketing Landing (No Auth required)
- `/i/[slug]/`: Public Guest Invitation (No Auth required)
- `/auth`: Authentication flow (Login/Signup)
- `/dashboard`: Authenticated Host Workspace Entry (Auth required)
- `/create`: Host Editor/Creation Flow (Auth required)
- `/templates/[id]`: Template Preview/Detail (Auth optional/context-aware)
- `components/marketing/`: Components for the public-facing site (Hero, Showcase, etc.)
- `components/guest/`: Components specific to the public invitation view (Envelope, Card, Countdown).
- `components/host/`: Components specific to the user workspace (Dashboard widgets, Editor panels).
- `components/shared/`: Reusable, pure UI primitives imported from `packages/ui`.

## 🛠️ Migration Strategy
1.  **Audit:** Identify components currently in broad folders (`components/card`, `components/marketing`, etc.) that belong exclusively to a domain (Guest vs. Host vs. Marketing).
2.  **Extract:** Move identified components into the corresponding domain folder (`components/guest/`, `components/host/`, `components/marketing/`).
3.  **Refactor Imports:** Update all usages (`page.tsx`, etc.) to reflect the new relative paths.
4.  **Validate:** Run `pnpm turbo run typecheck test build` to ensure no broken dependencies are introduced.

**Next Concrete Step:** Begin auditing component locations in `apps/web` by reading the contents of the component folders using `glob` and then reading the most complex/mixed files to start identifying candidates for extraction.