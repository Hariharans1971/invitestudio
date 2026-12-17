# Design System Strategy — InviteStudio

**Date:** 2026-12-17  
**Current State:** "Kolam & Ink" — Single design direction with 24 templates  
**Target:** Four distinct, production-ready design systems + extensible token architecture  
**Principle:** "Authentic cultural expression over generic aesthetics. No AI-generated layouts. No stock imagery. No excessive gradients. No repetitive card designs."

---

## Design Philosophy

### Core Tenets
1. **Tamil-First, Not Tamil-Added** — Every system renders Tamil beautifully by default
2. **Paper & Ink Materiality** — Tactile textures, foil, embossing, kolam linework
3. **Celebration-Specific, Not One-Size-Fits-All** — Wedding ≠ Birthday ≠ Corporate
4. **Performance as Aesthetic** — Light guest pages, graceful degradation, reduced-motion first
5. **Originality Over Trends** — No glassmorphism, no generic gradients, no copied layouts

### Visual Language: "Kolam & Ink" (Current Foundation)
| Element | Specification |
|---------|---------------|
| **Paper Base** | Ivory `#fdfbf6`, Cream `#f8f3e9`, White `#ffffff` |
| **Ink Primary** | Deep `#14100c`, Charcoal `#1f1a14`, Brown `#2e271d` |
| **Accent Terracotta** | `#b4451f` (primary), `#cf5427` (hover), `#e0703f` (light) |
| **Accent Maroon** | `#5c1a20` (deep), `#7a222a` (mid), `#96303a` (light) |
| **Accent Gold** | `#c99a3c` (primary), `#ddb55f` (light) |
| **Accent Leaf** | `#2f5d3a` (deep), `#3d7a4c` (mid) |
| **Display Font** | Fraunces (serif, variable, high contrast) |
| **Body Font** | Inter (sans, variable, excellent Tamil fallback) |
| **Tamil Font** | Noto Sans Tamil (primary), Arima (display alternative) |
| **Corner Radius** | 4px (sm), 8px (md), 14px (lg), full (pills) |
| **Motion** | 150ms fast, 250ms normal, 400ms slow; cubic-bezier(0.16, 1, 0.3, 1) |

---

## Four Design Systems

### 1. Tamil Heritage (தமிழ் பாரம்பரியம்)
**Essence:** "The invitation your grandmother would recognize, crafted for the screen."
**Occasions:** Traditional Weddings, Upanayanam, Grihapravesam, Seemantham, Religious ceremonies

| Token Category | Values |
|----------------|--------|
| **Color Palette** | Primary: Maroon `#5c1a20` + Gold `#c99a3c`<br>Secondary: Turmeric `#b4451f`, Kumkum `#96303a`, Temple Brass `#ddb55f`<br>Background: Banana leaf `#2f5d3a` (dark), Rice paper `#fdfbf6` (light) |
| **Typography** | Display: Fraunces SC (small caps) + Noto Serif Tamil<br>Body: Noto Sans Tamil + Inter<br>Pairing: "Heritage Tamil" — Tamil serif for headlines, Tamil sans for body |
| **Ornamentation** | Kolam threshold (arippukkolam) at card edges<br>Nethi border (traditional temple border) with mango leaf motifs<br>Brass lamp (kuthuvilakku) crest variants<br>Turmeric dot (kunkumam) accent marks |
| **Textures** | Handmade paper grain (subtle, 4% opacity)<br>Banana leaf fiber veins<br>Temple stone relief (embossed effect) |
| **Animations** | Kolam powder draw (CSS stroke-dashoffset)<br>Envelope flap unseal (wax seal break)<br>Lamp flame flicker (CSS keyframes, respects reduced-motion) |
| **Layout Archetypes** | **Ceremonial:** Central kolam gate, bilateral symmetry, hierarchical text<br>**Threshold:** Single kolam at fold, text radiates outward<br>**Processional:** Vertical scroll reveals ceremonies in sequence |
| **Photo Treatment** | Brass frame (ornate), Circular crop with kolam border, Sepia/duotone option |
| **Tamil-Specific** | Numerals: Tamil (௧, ௨, ௩...) for dates<br>Muhurtham formatting: நாள் / நேரம் labels<br>Traditional honorifics: திரு / திருமதி auto-suggest |

**Template Examples:**
- `wedding-heritage-01`: "Muhurtham Mandapam" — Kolam gate opens to ceremony timeline
- `wedding-heritage-02`: "Kalyana Thiruvizha" — Processional scroll with brass lamp waypoints
- `engagement-heritage-01`: "Nischayathartham" — Turmeric threshold, twin lamps
- `housewarming-heritage-01`: "Grihapravesam" — Mango leaf toranam, vastu compass

---

### 2. Modern Editorial (புதிய அமைப்பு)
**Essence:** "Swiss typography meets Chennai minimalism. Clean, confident, contemporary."
**Occasions:** Modern Weddings, Engagement, Corporate Events, Milestone Birthdays, Retirements

| Token Category | Values |
|----------------|--------|
| **Color Palette** | Primary: Ink `#1f1a14` + Paper `#ffffff`<br>Accent: Terracotta `#cf5427` (single accent rule)<br>Muted: Warm gray `#8a7a5f`, Cool gray `#6b5d47`<br>Background: Pure white `#ffffff`, Off-white `#fdfbf6` |
| **Typography** | Display: Fraunces (wide, tracking +0.08em)<br>Body: Inter (variable, 400/500/600)<br>Tamil: Noto Sans Tamil (matched weight to Inter)<br>Pairing: "Swiss Pairing" — Asymmetric headlines, generous leading |
| **Ornamentation** | Single gold rule (1px, `#c99a3c`) — never more than one per card<br>Minimal corner brackets (L-shape, 20px)<br>No kolam, no floral, no figurative motifs |
| **Textures** | None — pure color fields<br>Optional: Fine linen weave (1% opacity) on dark backgrounds |
| **Animations** | Card slide (horizontal, 300ms)<br>Rule draw (width 0→100%, 400ms)<br>Type reveal (staggered lines, 100ms delay) |
| **Layout Archetypes** | **Editorial:** Asymmetric grid, generous margins, pull quotes<br>**Minimal:** Centered, single column, maximal whitespace<br>**Magazine:** Multi-column, image-led, caption-heavy |
| **Photo Treatment** | Full-bleed, no frames, rounded corners (8px)<br>Duotone: Ink + Terracotta<br>Caption below in Tamil + English (small caps) |
| **Tamil-Specific** | Numerals: Arabic (1, 2, 3) for dates<br>Bilingual labels stacked: English top, Tamil bottom<br>No honorifics — first names only |

**Template Examples:**
- `wedding-editorial-01`: "Modern Vows" — Asymmetric type, single gold rule, full-bleed hero
- `engagement-editorial-01`: "The Ring" — Centered, one photo, one date, one line
- `corporate-editorial-01`: "Product Launch" — Magazine spread, pull quotes, timeline
- `birthday-editorial-01`: "Fifty" — Large numeral, duotone portrait, minimal text

---

### 3. Joyful Celebrations (மகிழ்ச்சிப் பெருவிழா)
**Essence:** "Color, pattern, and playfulness — for the celebrations that make life sweet."
**Occasions:** Birthdays, Baby Showers, Anniversaries, Naming Ceremonies, Graduations, Farewells

| Token Category | Values |
|----------------|--------|
| **Color Palette** | **Primary Set (rotate per template):**<br>• Marigold `#cf5427` + Deep Navy `#14100c`<br>• Rose `#96303a` + Cream `#fdfbf6`<br>• Sage `#3d7a4c` + Terracotta `#b4451f`<br>• Indigo `#2f5d7d` + Gold `#ddb55f`<br>Background: Always light (cream, white, pale tint) |
| **Typography** | Display: Fraunces (playful alternates, swashes enabled)<br>Body: Inter (rounded variant via `font-variation-settings`)<br>Tamil: Arima (rounded, friendly) + Noto Sans Tamil<br>Pairing: "Warm Display" — Tamil display for headlines, rounded sans for body |
| **Ornamentation** | Confetti scatter (SVG, 12 shapes, randomized positions)<br>Balloon string curves (quadratic bezier)<br>Garland drape (mango leaf + marigold, SVG path)<br>Confetti burst on open (CSS particles, reduced-motion: static) |
| **Textures** | Watercolor wash backgrounds (subtle, 6% opacity)<br>Handmade paper speckle<br>Chalk dust overlay on dark backgrounds |
| **Animations** | Confetti pop (staggered, spring physics via CSS)<br>Balloon rise (y: 100→0, rotate ±5°)<br>Garland drape (stroke-dashoffset, 800ms)<br>Photo shuffle (3D flip, CSS transform) |
| **Layout Archetypes** | **Festive:** Collage grid, overlapping photos, handwritten captions<br>**Playful:** Rounded cards, bright color blocks, large numerals<br>**Photo-led:** Polaroid stack, caption strips, tape tears |
| **Photo Treatment** | Polaroid frame (white border, bottom caption space)<br>Instant film color grading (warm, slight vignette)<br>Collage: Overlapping, rotated ±3° |
| **Tamil-Specific** | Numerals: Arabic with Tamil suffix (10th → 10ஆவது)<br>Playful honorifics: அண்ணா / அக்கா / தம்பி / தங்கச்சி<br>Emoji inline support (🎂, 🎉, 🌸) in wishes |

**Template Examples:**
- `birthday-joyful-01`: "First Birthday" — Polaroid stack, balloon numerals, confetti
- `babyshower-joyful-01`: "Seemantham Joy" — Garland drape, pastel palette, mango leaves
- `anniversary-joyful-01`: "Silver Jubilee" — Photo timeline, garland connector, wishes
- `graduation-joyful-01`: "Convocation" — Cap toss photo, chalk dust, timeline

---

### 4. Royal Luxury (அரசு பாரம்பரியம்)
**Essence:** "Palace invitations reborn — gold foil, deep colors, ceremonial gravity."
**Occasions:** Luxury Weddings, High-Profile Engagements, Corporate Galas, Milestone Anniversaries (50th+), VIP Events

| Token Category | Values |
|----------------|--------|
| **Color Palette** | **Primary:** Deep Maroon `#5c1a20` + Antique Gold `#c99a3c`<br>**Alternate:** Midnight Navy `#14100c` + Platinum `#ddb55f`<br>**Accent:** Ruby `#96303a`, Emerald `#2f5d3a`, Sapphire `#2f5d7d`<br>Background: Velvet `#1f1a14`, Silk `#fdfbf6`, Parchment `#2e271d` |
| **Typography** | Display: Fraunces (high contrast, wide, swashes)<br>Body: Inter (light 300 for body, 600 for emphasis)<br>Tamil: Noto Serif Tamil (display) + Noto Sans Tamil (body)<br>Pairing: "Cathedral Serif" — Serif for both scripts, high contrast |
| **Ornamentation** | Gold foil crest (wax seal, 3 variants: monogram, temple, floral)<br>Filigree corner brackets (gold, 40px, intricate)<br>Ornamental divider (gold, double line with center motif)<br>Embossed border (inner glow + outer shadow, CSS) |
| **Textures** | Velvet (dark backgrounds, 8% opacity noise)<br>Gold foil (accent elements, `mix-blend-mode: screen`)<br>Silk sheen (light backgrounds, subtle gradient) |
| **Animations** | Gold foil reveal (shimmer sweep, 600ms)<br>Envelope unseal (wax seal breaks, 3D rotate, 800ms)<br>Page turn (3D perspective, CSS only)<br>Sparkle particles on open (gold, respects reduced-motion) |
| **Layout Archetypes** | **Ceremonial:** Central crest, bilateral symmetry, hierarchical<br>**Editorial Luxe:** Asymmetric but balanced, gold rules, generous margins<br>**Suite:** 4-card fan (Main, Blessings, Ceremonies, Venue) — 3D perspective |
| **Photo Treatment** | Ornate gold frame (SVG, 3 variants)<br>Oval/rectangular with filigree corners<br>Duotone: Maroon + Gold |
| **Tamil-Specific** | Numerals: Tamil (௧, ௨...) for all numbers<br>Full honorifics: திருமதி / திரு / செல்வி / செல்வன்<br>Classical Tamil vocabulary: முகூர்த்தம், தீர்ப்பு, ஆசீர்வாதம்<br>Sanskritized names option |

**Template Examples:**
- `wedding-luxury-01`: "Maharaja Wedding" — Velvet envelope, gold foil crest, 4-card suite
- `engagement-luxury-01`: "Royal Nischayam" — Emerald silk, ruby accent, filigree corners
- `anniversary-luxury-01`: "Golden Jubilee" — Parchment, gold rules, photo timeline
- `corporate-luxury-01`: "Gala Dinner" — Midnight navy, platinum foil, minimal text

---

## Token Architecture (Extensible)

### Current: `packages/tokens/src/tokens.json`
```json
{
  "color": { "ink": {...}, "paper": {...}, "terracotta": {...}, "maroon": {...}, "gold": {...}, "leaf": {...}, "semantic": {...} },
  "font": { "family": {...}, "size": {...} },
  "space": {...},
  "radius": {...},
  "motion": {...}
}
```

### Extended: Design System Themes
```
packages/tokens/
├── src/
│   ├── tokens.json          # Base tokens (current)
│   ├── themes/
│   │   ├── tamil-heritage.json     # Theme overrides
│   │   ├── modern-editorial.json
│   │   ├── joyful-celebrations.json
│   │   ├── royal-luxury.json
│   │   └── index.ts                # Theme registry + resolver
│   ├── index.ts           # CSS var generator + TS types
│   └── css/
│       ├── base.css       # Base variables
│       └── themes.css     # Theme-specific variables
```

### Theme Token Structure
```json
{
  "name": "tamil-heritage",
  "displayName": "Tamil Heritage",
  "description": "Traditional South Indian celebrations",
  "extends": "base",
  "color": {
    "palette": {
      "primary": { "bg": "#5c1a20", "fg": "#fdfbf6", "accent": "#c99a3c" },
      "secondary": { "bg": "#2f5d3a", "fg": "#fdfbf6", "accent": "#ddb55f" },
      "tertiary": { "bg": "#b4451f", "fg": "#fdfbf6", "accent": "#c99a3c" }
    },
    "ornament": { "gold": "#c99a3c", "brass": "#ddb55f", "vermilion": "#96303a" }
  },
  "font": {
    "display": { "family": "'Fraunces', 'Noto Serif Tamil', serif", "features": "cv01, cv02, swsh" },
    "body": { "family": "'Noto Sans Tamil', 'Inter', sans-serif" },
    "pairings": ["heritage-tamil", "traditional-tamil", "temple-serif"]
  },
  "ornamentation": {
    "kolam": ["threshold", "gate", "processional", "radial"],
    "border": ["nethi", "mango-leaf", "temple"],
    "crest": ["lamp", "monogram", "floral"],
    "divider": ["double-gold", "kolam-dots", "mango-leaf"]
  },
  "textures": {
    "paper": ["handmade", "banana-leaf", "temple-stone"],
    "opacity": 0.04
  },
  "animations": {
    "opening": ["kolam-draw", "envelope-unseal", "lamp-flicker"],
    "transition": ["rule-draw", "slide-reveal", "fade"],
    "duration": { "fast": "150ms", "normal": "300ms", "slow": "600ms" }
  },
  "layout": {
    "archetypes": ["ceremonial", "threshold", "processional"],
    "photoFrames": ["brass-ornate", "circular-kolam", "sepia-duotone"]
  },
  "tamil": {
    "numerals": "tamil",
    "honorifics": true,
    "vocabulary": "classical",
    "muhurthamFormat": true
  }
}
```

### Theme Resolution (Runtime)
```typescript
// packages/tokens/src/themes/index.ts
type ThemeName = 'base' | 'tamil-heritage' | 'modern-editorial' | 'joyful-celebrations' | 'royal-luxury';

function resolveTheme(theme: ThemeName): TokenSet {
  const base = loadBaseTokens();
  if (theme === 'base') return base;
  const overrides = loadThemeOverrides(theme);
  return deepMerge(base, overrides);
}

// CSS variable injection at app root
function applyTheme(theme: ThemeName) {
  const tokens = resolveTheme(theme);
  const root = document.documentElement;
  Object.entries(flatten(tokens.color)).forEach(([key, value]) => {
    root.style.setProperty(`--is-color-${key}`, value);
  });
  // ... font, space, radius, motion, ornamentation
}
```

---

## Component Integration

### Design System Selector (Editor)
```tsx
// apps/web/components/editor/DesignSystemSelector.tsx
const DESIGN_SYSTEMS = [
  { id: 'tamil-heritage', name: 'Tamil Heritage', icon: '🪔', occasions: ['wedding', 'housewarming', 'religious'] },
  { id: 'modern-editorial', name: 'Modern Editorial', icon: '📐', occasions: ['wedding', 'engagement', 'corporate', 'birthday'] },
  { id: 'joyful-celebrations', name: 'Joyful Celebrations', icon: '🎉', occasions: ['birthday', 'babyshower', 'anniversary', 'graduation'] },
  { id: 'royal-luxury', name: 'Royal Luxury', icon: '👑', occasions: ['wedding', 'engagement', 'anniversary', 'corporate'] },
] as const;

// Each template belongs to ONE design system
// Template registry updated with `designSystem` field
```

### Template Registry Update
```python
# apps/api/app/templates_registry.py
TEMPLATES = [
    {
        "id": "wedding-01",
        "name": "Thiruvizha Kolam",
        "category": "wedding",
        "designSystem": "tamil-heritage",  # NEW FIELD
        ...
    },
    # All 24 existing + 56 new templates tagged
]
```

### Guest Page Theme Application
```tsx
// apps/web/app/i/[slug]/page.tsx
const theme = template.designSystem;  // From API
useEffect(() => {
  applyTheme(theme);  // Inject CSS variables
}, [theme]);
```

---

## Asset Strategy

### Original Cultural Imagery (No Stock)
| Asset Type | Source | Count | Licensing |
|------------|--------|-------|-----------|
| **Photographs** | Commissioned South Indian photographer | 20+ | Exclusive license |
| **Kolam Patterns** | Designed in-house (SVG paths) | 50+ | Original |
| **Ornament Crests** | Designed in-house (SVG) | 30+ | Original |
| **Textures** | Procedural (CSS/Canvas) + scanned handmade paper | 10+ | Original |
| **Fonts** | Google Fonts (Fraunces, Inter, Noto Sans Tamil, Noto Serif Tamil, Arima) | 5 | SIL OFL |

### Asset Pipeline
```
assets/
├── photos/              # Commissioned, web-optimized (WebP, AVIF)
│   ├── tamil-heritage/  # Temple, lamps, kolam, mandapam
│   ├── modern-editorial/# Architecture, clean spaces, details
│   ├── joyful/          # Flowers, celebrations, candid moments
│   └── luxury/          # Velvet, gold, palace details
├── svg/
│   ├── kolam/           # Threshold, gate, processional, radial
│   ├── crests/          # Lamp, monogram, floral, temple
│   ├── borders/         # Nethi, mango-leaf, filigree
│   └── dividers/        # Gold rules, kolam dots, garlands
├── textures/
│   ├── paper/           # Handmade, banana-leaf, temple-stone
│   └── fabric/          # Velvet, silk, linen
└── fonts/               # Self-hosted subset (woff2)
```

---

## Motion Principles

### Universal (All Systems)
- **Reduced Motion First** — Every animation has `prefers-reduced-motion: reduce` fallback (static state)
- **Performance Budget** — Guest pages: 0ms JS animation; Marketing: <16ms frame
- **Meaningful Motion** — Animations communicate state change (open, switch, save, error)
- **Respect Context** — No auto-play on load; user-initiated only

### System-Specific
| System | Opening Motion | Transitions | Particles |
|--------|----------------|-------------|-----------|
| Tamil Heritage | Kolam powder draw (2s) | Rule draw, slide | Lamp flicker (CSS) |
| Modern Editorial | Card slide (300ms) | Rule draw, type reveal | None |
| Joyful Celebrations | Confetti pop (spring) | Balloon rise, garland drape | Confetti burst (CSS) |
| Royal Luxury | Foil shimmer sweep (600ms) | 3D envelope unseal (800ms) | Gold sparkles (CSS) |

---

## Accessibility Requirements

### Per System (WCAG AA Minimum)
| Requirement | Implementation |
|-------------|----------------|
| **Contrast** | All text ≥ 4.5:1; Large text ≥ 3:1; Gold foil on maroon tested |
| **Text Scaling** | `rem` units; max 200% zoom without horizontal scroll |
| **Focus Visible** | 2px outline, terracotta color, offset 2px |
| **Reduced Motion** | All animations disabled; instant state changes |
| **Screen Reader** | Semantic HTML; `lang` attributes per script; ARIA labels |
| **Color Blind** | No color-only information; patterns + labels for charts |
| **Tamil-Specific** | `lang="ta"` on all Tamil text; Noto Sans Tamil loaded with `font-display: swap`; numerals configurable |

---

## Implementation Phases

### Phase 3A: Token Architecture (Week 1-2)
- [ ] Extend `packages/tokens` with theme system
- [ ] Build CSS variable generator for themes
- [ ] Add theme resolver runtime
- [ ] Update Tailwind config for theme-aware utilities

### Phase 3B: Design System Specs (Week 2-4)
- [ ] Document all 4 systems in `apps/design-system` (8 new pages)
- [ ] Create component playground for each system
- [ ] Design review with founder — approve visual direction

### Phase 3C: Template Migration (Week 4-8)
- [ ] Tag existing 24 templates with design systems
- [ ] Create 56 new templates across 6 categories
- [ ] Each template: 2 palettes, 2 typographies, 2 animations per system
- [ ] QA: Visual regression tests for all templates

### Phase 3D: Editor Integration (Week 8-10)
- [ ] Design system selector in editor (Step 0)
- [ ] Template gallery filtered by design system + occasion
- [ ] Live preview switches theme variables
- [ ] Publish includes design system in invitation content

### Phase 3E: Guest Page Polish (Week 10-12)
- [ ] Guest page applies theme from invitation
- [ ] Motion respects reduced-motion per system
- [ ] Tamil numerals/honorifics per system config
- [ ] Lighthouse ≥ 90 on all 4 systems

---

## Quality Gates

| Gate | Criteria | Tool |
|------|----------|------|
| **Token Validity** | All CSS variables resolve; no undefined references | Custom script + TypeScript |
| **Contrast** | All text combinations ≥ 4.5:1 | axe-core + manual audit |
| **Motion** | `prefers-reduced-motion` tested on all animations | Playwright + manual |
| **Tamil Rendering** | No tofu; correct shaping; numerals per config | Device farm (BrowserStack) |
| **Performance** | Guest page < 100KB JS; Lighthouse ≥ 90 | Lighthouse CI |
| **Visual Regression** | All templates match approved baselines | Playwright visual diff |

---

## Governance

- **Design System Owner:** UI Designer (reviews all new tokens/components)
- **Token Changes:** PR required; visual diff in CI; founder sign-off for new themes
- **Template Approval:** Design review → founder approval → merge
- **Versioning:** Semantic versioning for tokens (`@invitestudio/tokens@1.2.0`)
- **Deprecation:** 2 major versions notice; migration guide required

---

*Design System Strategy v1.0 — Ready for Phase 3 execution. All systems original, culturally authentic, and technically implementable within existing stack.*