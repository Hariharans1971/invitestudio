# ADR-002: CSS-3D guest invitations; Three.js restricted to marketing hero

Date: 2026-12-16 · Status: accepted (founder decision #3, Phase 00/02)

## Context
Guest pages must load fast on modest Android phones over 4G (NFR-PERF-001:
Lighthouse mobile ≥ 90, p75 < 3s). Three.js bundles add 500KB+ and battery cost.

## Decision
- Guest invitation pages: CSS 3D transforms + Motion only; opening animation is
  skippable and collapses under `prefers-reduced-motion`; text-first mode available.
- Marketing landing: rich motion allowed (GSAP-class scroll storytelling; interactive
  3D hero). Current build uses a CSS-3D envelope hero with a capability fallback
  ladder; Three.js/R3F integration remains a planned enhancement for the marketing
  route only, gated by a bundle-budget check.

## Consequences
- Guest experience stays emotional but light.
- A CI bundle check must prevent heavy 3D libs from entering guest chunks.
