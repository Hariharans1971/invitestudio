# ADR-001: Modular monolith, no microservices

Date: 2026-12-16 · Status: accepted

## Context
Single-developer portfolio-grade product with a complete commercial transaction to
demonstrate. Phase 00/02 mandated avoiding premature microservices.

## Decision
One FastAPI app with internal feature modules (auth, invitations, media, commerce,
guest, dashboard, admin, invoices) and one PostgreSQL (dev: SQLite) database.
Next.js serves all customer surfaces. No service boundaries are drawn at runtime;
module boundaries are import boundaries only.

## Consequences
- Deployment and local dev stay simple (uvicorn + next dev).
- Feature modules keep future extraction possible if evidence ever justifies it.
- Trade-off: no independent scaling — accepted, out of MVP scope.
