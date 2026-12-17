# Atelier redesign — change manifest

This manifest describes this redesign's edits, not every pre-existing dirty file
in the working tree. Branch: `feat/cinematic-invitation`.

## Customer application

- `apps/web/app/page.tsx` — editorial invitation narrative and closing CTA.
- `apps/web/app/layout.tsx` — presentation-only route surface wrapper.
- `apps/web/app/globals.css` — atelier stylesheet and fail-visible reveal baseline.
- `apps/web/app/atelier.css` — paper, typography, responsive compositions,
  product screen finishing, motion fallback and focus styles.
- `apps/web/app/auth/page.tsx` — paper composition class only.
- `apps/web/app/checkout/[invitationId]/page.tsx` — paper composition class only.
- `apps/web/components/ProductSurface.tsx` — route-scoped visual styling.
- `apps/web/components/Envelope3D.tsx` — accessible CSS envelope fallback.
- `apps/web/components/marketing/Hero.tsx` — capability gate, error boundary,
  shared opening state, hero copy and CTAs.
- `apps/web/components/marketing/Hero3D.tsx` — original paper geometry, bilingual
  texture, flap/extraction/fold sequence, pointer tilt, on-demand rendering.
- `apps/web/components/marketing/Kolam.tsx` — original fine-line SVG.
- `apps/web/components/marketing/ProductStory.tsx` — bilingual specimen,
  timeline, editable names and attendance demonstration.
- `apps/web/components/marketing/AnimatedHeader.tsx` — mobile disclosure,
  Escape/focus handling and skip link.
- `apps/web/components/marketing/TemplateShowcase.tsx` — paper gallery,
  independent palette buttons and template links.
- `apps/web/components/marketing/SiteFooter.tsx` — original kolam closing detail.

## Design system and tooling

- `apps/design-system/app/atelier/page.tsx` — palette, typography, motion,
  3D/fallback contracts and desktop/mobile composition documentation.
- `apps/design-system/app/layout.tsx` — independent atelier link, responsive docs.
- `apps/design-system/app/motion/page.tsx` — current choreography documentation.
- Both apps' `next.config.ts`, `tsconfig.json`, `next-env.d.ts` — isolated build
  output option and Next-generated type references.
- `turbo.json` — hash/pass build-directory environment variable and cache output.
- `.gitignore` — generated verification output and screenshots.
- `e2e/inspect-atelier.mjs` — real Chromium screenshots, computed styles,
  browser errors, demo interactions, forced WebGL fallback and navigation checks.
- `e2e/specs/atelier.spec.ts` — fallback keyboard controls, mobile menu, live
  previews, axe and no-JavaScript narrative.
- `e2e/specs/journey.spec.ts` — screenshot capture at existing journey checkpoints.
- Visual snapshot PNGs — intentionally rebaseline only after inspecting changes.
- `docs/design-references.md` — inspected URLs, specific influences and access limits.
- `PROJECT_STATUS.md` — actual verification results and remaining checks.

The redesign introduces no backend, payment-provider, authentication, invoice,
publishing, persistence or RSVP rule changes.
