# Invitation Health Check — shared rule table (HC-01..HC-17)

Source of truth for both implementations:
- TypeScript: `packages/invitation-core/src/health.ts` (editor feedback)
- Python: `apps/api/app/health_rules.py` (authoritative publish gate, FR-HC-013)

Publishing requires **zero blocking** issues. Warnings/suggestions never block.
All rules are deterministic; automated checks cannot guarantee correctness — the UI
always states this (FR-HC-014).

| Rule | Check | Severity | Publish impact |
|---|---|---|---|
| HC-01 | Missing names / ceremony name (in any chosen language) | blocking | Blocks |
| HC-02 | Missing or <3-char title | blocking | Blocks |
| HC-03 | Ceremony missing date or start/end time | blocking | Blocks |
| HC-04 | Ceremony missing venue / venue missing name or address | blocking | Blocks |
| HC-05 | Ceremony date in the past | blocking | Blocks |
| HC-06 | End ≤ start without "Ends next day" flag | blocking | Blocks |
| HC-07 | Ceremony time overlap | warning | Warns |
| HC-08 | Venue missing map link | warning | Warns |
| HC-09 | Bilingual field empty in a chosen language while the other is filled | warning | Warns |
| HC-10 | Measured text overflow in preview (incl. Tamil) | warning | Warns |
| HC-11 | Contrast < 4.5:1 on custom palette | warning | Warns |
| HC-12 | Corrupt/undecodable photo; >3 photos | blocking (count) | Blocks |
| HC-13 | Photo oversized (>8000px or >40MP) | warning | Warns |
| HC-14 | Empty visible section | suggestion | Suggests |
| HC-15 | Horizontal overflow in mobile preview frame | warning | Warns |
| HC-16 | No ceremonies / more than 6 | blocking | Blocks |
| HC-17 | Very long single-word field (measured clip risk) | warning | Warns |

Notes:
- HC-05 applies per ceremony; a past ceremony never blocks editing/updating other
  upcoming ceremonies (M5 correction).
- HC-10/HC-11/HC-15/HC-17 are measured client-side in the preview (deterministic DOM
  measurement); the server re-runs HC-01..09/12..14/16 at publish time.
- Field paths in every issue enable jump-to-field navigation (FR-HC-011).
