# apps/web — frontend instructions

Customer-facing Next.js App Router app (marketing, editor, dashboard, guest
pages). Port 3000.

- Read the repo-root `AGENTS.md` first; it governs everything.
- All styling through tokens (`--is-*` variables from `@invitestudio/ui/styles.css`
  and `packages/tokens`). Tailwind v4 via `@tailwindcss/postcss`; utility
  classes only for layout/spacing; colours via arbitrary-value vars.
- **Guest routes (`/i/**`, `/r/**`): keep light.** No Three.js, no GSAP, no
  drei. CSS/Motion only. These are the pages elderly guests on modest phones
  open over 4G.
- Marketing routes may use Motion + GSAP ScrollTrigger + lazy R3F with the
  ADR-002 fallback ladder (3D → CSS → static).
- Server components fetch via `lib/api.ts`; it resolves an absolute URL
  server-side (`API_BASE_URL_INTERNAL`) and same-origin rewrites client-side.
  Never call relative URLs from server components.
- Bilingual fields everywhere; no English-only validation.
- Run before done: `pnpm --filter @invitestudio/web typecheck` and
  `pnpm --filter @invitestudio/web build`.
