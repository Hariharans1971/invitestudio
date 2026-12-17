export type DesignSystemId =
  | "tamil-heritage"
  | "modern-editorial"
  | "joyful-celebrations"
  | "royal-luxury";

export interface DesignSystemSpec {
  id: DesignSystemId;
  name: string;
  tamilName: string;
  tagline: string;
  personality: string;
  occasions: string[];
  colors: {
    surface: string;
    surfaceAlt: string;
    ink: string;
    inkMuted: string;
    accent: string;
    secondary: string;
    border: string;
  };
  typography: {
    display: string;
    body: string;
    tamilCompatibility: string;
    lineHeightBody: string;
  };
  iconography: string;
  spacing: {
    cardPadding: string;
    sectionGap: string;
    scale: string;
  };
  grid: string;
  borders: string;
  shadows: string;
  textures: string;
  illustrationStyle: string;
  photographyTreatment: string;
  controls: {
    buttonRadius: string;
    buttonStyle: string;
    inputStyle: string;
    states: string;
  };
  responsiveBehavior: string;
  motion: {
    durationMs: number;
    easing: string;
    signature: string;
  };
  accessibility: string[];
}

export const DESIGN_SYSTEMS: DesignSystemSpec[] = [
  {
    id: "tamil-heritage",
    name: "Tamil Heritage",
    tamilName: "தமிழ் பாரம்பரியம்",
    tagline: "Temple architecture, kolam linework & handmade pathirikai warmth.",
    personality:
      "Sacred, hospitable and rooted in Tamil Nadu pathirikai printing traditions — maroon ink, ivory cotton paper, turmeric, brass and jasmine.",
    occasions: ["Wedding", "Engagement", "Housewarming", "Half-saree", "Ear piercing"],
    colors: {
      surface: "#fdfbf6",
      surfaceAlt: "#f8f3e9",
      ink: "#1f1a14",
      inkMuted: "#6b5d47",
      accent: "#5c1a20",
      secondary: "#c99a3c",
      border: "rgba(201, 154, 60, 0.55)",
    },
    typography: {
      display: "'Fraunces', 'Noto Serif Tamil', Georgia, serif",
      body: "'Inter', 'Noto Sans Tamil', system-ui, sans-serif",
      tamilCompatibility:
        "Noto Sans Tamil + Noto Serif Tamil fallback with 1.6 line-height and overflow-wrap: anywhere for compound Tamil script.",
      lineHeightBody: "1.6",
    },
    iconography: "Fine 1.5px stroke SVG temple gopuram, kuthuvilakku brass lamps, and 8-dot pulli kolam crests.",
    spacing: {
      cardPadding: "1.75rem (mobile) / 2.5rem (desktop)",
      sectionGap: "1.5rem",
      scale: "4px base rhythm (8, 12, 16, 24, 32, 48)",
    },
    grid: "Centered ceremonial single-column card (max-w-xl) with symmetrical 2-column date & venue pillars.",
    borders: "Double-rule inner filigree frame with 1px outer border and kolam corner brackets.",
    shadows: "Warm sepia paper elevation: 0 18px 42px rgba(46, 32, 18, 0.14).",
    textures: "Subtle cotton-rag handmade paper grain and faint kolam dot matrix.",
    illustrationStyle: "Hand-drawn geometric kolam linework, mango leaf toranam, brass lamp silhouettes.",
    photographyTreatment: "Arched temple-courtyard framing with warm ivory vignette and gold hairline border.",
    controls: {
      buttonRadius: "8px",
      buttonStyle: "Maroon or terracotta solid fill with gold focus ring and subtle press compression.",
      inputStyle: "1px ink-muted border on crisp paper-0 surface, 44px minimum touch height.",
      states: "Hover darkens 8%, focus-visible 2px terracotta outline, disabled 45% opacity.",
    },
    responsiveBehavior: "320px+ single column, Tamil wrapping enabled, sticky mobile RSVP action bar.",
    motion: {
      durationMs: 420,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      signature: "Wax-seal press, slow envelope unseal, and progressive SVG kolam stroke draw.",
    },
    accessibility: [
      "WCAG AA contrast >= 4.5:1 across ivory/maroon/ink combinations",
      "Honours prefers-reduced-motion (opens card immediately, zero continuous drift)",
      "One-tap Simple Text mode for elders on 4G connections",
    ],
  },
  {
    id: "modern-editorial",
    name: "Modern Editorial",
    tamilName: "நவீன இதழியல்",
    tagline: "Magazine typography, asymmetric grids & quiet negative space.",
    personality:
      "Architectural, contemporary and restrained — editorial serifs and clean sans typography let photography and schedule clarity speak.",
    occasions: ["Reception", "Engagement", "Corporate", "Conference", "Anniversary"],
    colors: {
      surface: "#faf8f4",
      surfaceAlt: "#efeae0",
      ink: "#171614",
      inkMuted: "#5c574f",
      accent: "#b4451f",
      secondary: "#2f5d3a",
      border: "rgba(23, 22, 20, 0.14)",
    },
    typography: {
      display: "'Fraunces', 'Noto Serif Tamil', Georgia, serif",
      body: "'Inter', 'Noto Sans Tamil', system-ui, sans-serif",
      tamilCompatibility:
        "Balanced x-height pairing between Inter and Noto Sans Tamil (400/500/600) with crisp uppercase tracking on English kickers only.",
      lineHeightBody: "1.55",
    },
    iconography: "Minimal geometric hairlines, directional arrows, and numeral chapter markers (01, 02).",
    spacing: {
      cardPadding: "2rem / 3rem",
      sectionGap: "2rem",
      scale: "8px editorial baseline grid",
    },
    grid: "Asymmetric 1.15fr / 0.85fr split on desktop collapsing cleanly to stacked editorial spread on mobile.",
    borders: "1px structural hairline rules separating metadata rows and ceremony blocks.",
    shadows: "Near-flat architectural shadow: 0 8px 24px rgba(20, 16, 12, 0.06).",
    textures: "Matte uncoated editorial stock; zero heavy grain or ornament noise.",
    illustrationStyle: "Restrained typographic rules, monogram initials and architectural arch masks.",
    photographyTreatment: "Full-bleed portrait or 4:5 editorial crop with clean 2px radius and high-contrast captioning.",
    controls: {
      buttonRadius: "6px",
      buttonStyle: "High-contrast ink-950 primary button and hairline-bordered secondary button.",
      inputStyle: "Minimal bottom/full-border fields with unambiguous inline validation.",
      states: "Crisp 150ms hover underline/fill transitions, high-visibility focus ring.",
    },
    responsiveBehavior: "Fluid clamp() display sizing from 320px to 1920px without horizontal overflow.",
    motion: {
      durationMs: 260,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      signature: "Measured editorial opacity & 14px vertical paper slide.",
    },
    accessibility: [
      "Strict semantic heading hierarchy (h1 -> h2 -> h3)",
      "No uppercase letter-spacing applied to Tamil script (preserves ligatures)",
      "Keyboard-navigable tab order and visible focus indicators",
    ],
  },
  {
    id: "joyful-celebrations",
    name: "Joyful Celebrations",
    tamilName: "மகிழ்ச்சி விழாக்கள்",
    tagline: "Vibrant occasion palettes, playful type & festive botanical charm.",
    personality:
      "Warm, lively and celebratory — tailored for birthdays, baby showers, naming ceremonies, graduations, festivals and reunions.",
    occasions: ["Birthday", "Baby shower", "Naming ceremony", "Graduation", "Festival", "Reunion"],
    colors: {
      surface: "#fffaf1",
      surfaceAlt: "#fef1da",
      ink: "#231a15",
      inkMuted: "#6a5547",
      accent: "#d9532f",
      secondary: "#1b6d6b",
      border: "rgba(217, 83, 47, 0.28)",
    },
    typography: {
      display: "'Fraunces', 'Noto Sans Tamil', serif",
      body: "'Inter', 'Noto Sans Tamil', system-ui, sans-serif",
      tamilCompatibility:
        "Bold friendly Tamil headlines paired with legible 16px+ body copy for multi-generational family sharing.",
      lineHeightBody: "1.6",
    },
    iconography: "Festive marigold garlands, celebratory stars, botanical sprigs and milestone badges.",
    spacing: {
      cardPadding: "1.5rem / 2.25rem",
      sectionGap: "1.25rem",
      scale: "4px/8px playful rhythm with generous tap targets",
    },
    grid: "Rounded modular card stack with clear time-pill schedule cards.",
    borders: "2px soft dashed or solid warm accent borders with 18px corner radius.",
    shadows: "Lifted tactile card shadow: 0 14px 32px rgba(217, 83, 47, 0.12).",
    textures: "Warm sunlit cream paper with subtle confetti/petal accents.",
    illustrationStyle: "Custom SVG floral garlands, confetti motes, festive banners and milestone seals.",
    photographyTreatment: "Rounded 16px polaroid/arch frames with playful warm border contrast.",
    controls: {
      buttonRadius: "9999px (pill)",
      buttonStyle: "Tangerine or peacock-teal pill CTAs with gentle spring press feedback.",
      inputStyle: "Rounded 10px inputs with clear focus halo and friendly helper copy.",
      states: "Spring scale 0.98 on active press, clear disabled & error states.",
    },
    responsiveBehavior: "Thumb-friendly pill filters and single-column RSVP step flow on 320px–430px phones.",
    motion: {
      durationMs: 340,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      signature: "Gentle petal/confetti settle on envelope open (stops after reveal; respects reduced motion).",
    },
    accessibility: [
      "Every vibrant colour combination checked for >= 4.5:1 foreground contrast",
      "Animated petals marked aria-hidden and disabled under prefers-reduced-motion",
      "Large 44px+ touch targets for children/elder-friendly interaction",
    ],
  },
  {
    id: "royal-luxury",
    name: "Royal Luxury",
    tamilName: "அரச கௌரவம்",
    tagline: "Deep jewel tones, burnished gold foil & embossed monograms.",
    personality:
      "Heirloom, dignified and ceremonial — crafted for grand weddings, formal receptions, silver/golden jubilees and royal-inspired suites.",
    occasions: ["Wedding", "Reception", "Anniversary", "Shop inauguration"],
    colors: {
      surface: "#13312a",
      surfaceAlt: "#1c4239",
      ink: "#f7f0e2",
      inkMuted: "#d4c6a8",
      accent: "#d6ad53",
      secondary: "#9f7831",
      border: "rgba(214, 173, 83, 0.52)",
    },
    typography: {
      display: "'Fraunces', 'Noto Serif Tamil', Georgia, serif",
      body: "'Inter', 'Noto Sans Tamil', system-ui, sans-serif",
      tamilCompatibility:
        "High-contrast parchment-on-emerald Tamil typography (>= 9:1 contrast) avoiding thin hairlines on dark surfaces.",
      lineHeightBody: "1.6",
    },
    iconography: "Embossed monogram medallions, twin-peacock / lotus filigree corners and gold dividers.",
    spacing: {
      cardPadding: "2rem / 2.75rem",
      sectionGap: "1.75rem",
      scale: "8px ceremonial proportion grid",
    },
    grid: "Framed heirloom triptych / centered medallion composition.",
    borders: "Triple-layered antique gold border (outer 1px + inset filigree rule).",
    shadows: "Deep jewel ambient shadow: 0 24px 60px rgba(8, 20, 17, 0.45).",
    textures: "Velvet matte emerald/plum cardstock with subtle diagonal gold foil sheen on interaction.",
    illustrationStyle: "Symmetrical ornamental crests, embossed wax seals and botanical borders.",
    photographyTreatment: "Gold-keylined archival frames with warm tonal balance.",
    controls: {
      buttonRadius: "8px",
      buttonStyle: "Antique gold primary CTA with dark emerald ink text (high contrast) and subtle foil sweep.",
      inputStyle: "High-contrast ivory fields on dark jewel cards for effortless guest form entry.",
      states: "Clear gold focus outline, tactile active press, unambiguous error banner.",
    },
    responsiveBehavior: "Proportional frame inset scales down gracefully on 320px viewports without clipping.",
    motion: {
      durationMs: 480,
      easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      signature: "Regal gate reveal and subtle gold foil specular shimmer on pointer hover.",
    },
    accessibility: [
      "Dark-surface text strictly uses parchment #f7f0e2 (>= 10:1 contrast on #13312a)",
      "Gold accents paired with dark ink on buttons so contrast never drops below AA",
      "Simple Text mode switches immediately to light ivory paper on request",
    ],
  },
];

export function getDesignSystem(id: DesignSystemId): DesignSystemSpec {
  return DESIGN_SYSTEMS.find((d) => d.id === id) ?? DESIGN_SYSTEMS[0]!;
}
