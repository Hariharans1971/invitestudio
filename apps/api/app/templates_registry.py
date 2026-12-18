"""Twenty-four original seeded templates across five categories.

A template is a renderer over the template-independent content document (FR-EDIT-002).
Design language: original 'Kolam & Ink' direction — no generic gradients, curated options only.
Every template has a genuinely different composition, typography, palette and opening treatment.
No stock imagery or commercial assets are referenced; palettes and motifs are original.
"""
from typing import Any

from .templates_catalog import EXPANDED_TEMPLATES

_BASE_TEMPLATES: list[dict[str, Any]] = [
    # ================= WEDDING (7) =================
    {
        "id": "wedding-01",
        "name": "Thiruvizha Kolam",
        "category": "wedding",
        "description": "A kolam gate opens onto the muhurtham and the rituals — bilingual, with a ceremonial opening.",
        "layout": "ceremonial",
        "photoSlots": ["hero", "portrait", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Royal Sapphire & Gold", "bg": "#1e3a8a", "fg": "#ffffff", "accent": "#fbbf24"},
            {"id": "emerald", "name": "Emerald & Mint", "bg": "#064e3b", "fg": "#ffffff", "accent": "#6ee7b7"},
            {"id": "rose", "name": "Rose Blush & Berry", "bg": "#fff1f2", "fg": "#881337", "accent": "#be123c"},
            {"id": "lavender", "name": "Lavender Luxe", "bg": "#f5f3ff", "fg": "#3b0764", "accent": "#6d28d9"},
            {"id": "coral", "name": "Sunset Coral", "bg": "#fff7ed", "fg": "#7c2d12", "accent": "#c2410c"},
            {"id": "indigo", "name": "Midnight Indigo", "bg": "#1e1b4b", "fg": "#ffffff", "accent": "#a5b4fc"},
        ],
        "typographies": [
            {"id": "default", "name": "Editorial Serif", "display": "serif", "body": "sans"},
            {"id": "classic", "name": "Classic Tamil Pairing", "display": "serif", "body": "tamil-first"},
        ],
        "animations": [
            {"id": "default", "name": "Kolam unfold", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "wedding-02",
        "name": "Manjal Pathirikai",
        "category": "wedding",
        "description": "A minimal turmeric-yellow pathirikai with generous whitespace and quiet typography.",
        "layout": "minimal",
        "photoSlots": ["hero"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Ocean Teal & Sun", "bg": "#0f766e", "fg": "#ffffff", "accent": "#fef08a"},
            {"id": "sage", "name": "Sage Botanical", "bg": "#f0fdf4", "fg": "#14532d", "accent": "#15803d"},
            {"id": "sky", "name": "Cerulean & Navy", "bg": "#eff6ff", "fg": "#1e3a8a", "accent": "#1d4ed8"},
        ],
        "typographies": [
            {"id": "default", "name": "Quiet Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Paper lift", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "wedding-03",
        "name": "Kovil Archanai",
        "category": "wedding",
        "description": "Temple-inspired gopuram motif with brass-lamp gold and deep ink — sacred and traditional.",
        "layout": "ceremonial",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Brass & Vermilion", "bg": "#14100c", "fg": "#fdfbf6", "accent": "#ddb55f"},
            {"id": "saffron", "name": "Saffron & Ash", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#e0703f"},
        ],
        "typographies": [
            {"id": "default", "name": "Temple Serif", "display": "serif", "body": "tamil-first"},
        ],
        "animations": [
            {"id": "default", "name": "Gopuram rise", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "wedding-04",
        "name": "Velli Porul",
        "category": "wedding",
        "description": "Ivory and antique gold — restrained luxury for a contemporary South Indian wedding.",
        "layout": "editorial",
        "photoSlots": ["hero", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Ivory & Antique Gold", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#c99a3c"},
            {"id": "dusk", "name": "Dusk & Silver", "bg": "#2e271d", "fg": "#f8f3e9", "accent": "#ddb55f"},
        ],
        "typographies": [
            {"id": "default", "name": "High Contrast Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Gold foil reveal", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "wedding-05",
        "name": "Pookkalam Cinematic",
        "category": "wedding",
        "description": "Cinematic floral composition with layered petal motifs and dramatic ink shadows.",
        "layout": "ceremonial",
        "photoSlots": ["hero", "portrait", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Marigold & Midnight", "bg": "#14100c", "fg": "#fdfbf6", "accent": "#cf5427"},
            {"id": "rose", "name": "Rose & Paper", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#96303a"},
        ],
        "typographies": [
            {"id": "default", "name": "Flowing Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Petal unfurl", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "wedding-06",
        "name": "Sacred Union",
        "category": "wedding",
        "description": "Christian wedding design with cross motif, ivory vellum and burgundy ribbon accents.",
        "layout": "editorial",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Vellum & Burgundy", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#5c1a20"},
            {"id": "ivory", "name": "Ivory & Sage", "bg": "#f8f3e9", "fg": "#1f1a14", "accent": "#2f5d3a"},
        ],
        "typographies": [
            {"id": "default", "name": "Cathedral Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Ribbon draw", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "wedding-07",
        "name": "Modern Editorial",
        "category": "wedding",
        "description": "Editorial magazine layout with asymmetric type, bold maroon rules and generous margins.",
        "layout": "editorial",
        "photoSlots": ["hero", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Ink & Maroon", "bg": "#ffffff", "fg": "#1f1a14", "accent": "#5c1a20"},
            {"id": "paper", "name": "Rice Paper", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#b4451f"},
        ],
        "typographies": [
            {"id": "default", "name": "Swiss Pairing", "display": "sans", "body": "sans"},
            {"id": "classic", "name": "Serif Mix", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Slide reveal", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    # ================= ENGAGEMENT (5) =================
    {
        "id": "engagement-01",
        "name": "Taali Tie",
        "category": "engagement",
        "description": "The talli moment, framed in terracotta and rice paper — warm, modern, bilingual.",
        "layout": "ceremonial",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Rose Blush & Berry", "bg": "#fff1f2", "fg": "#881337", "accent": "#be123c"},
            {"id": "lavender", "name": "Lavender Violet", "bg": "#f5f3ff", "fg": "#3b0764", "accent": "#6d28d9"},
        ],
        "typographies": [
            {"id": "default", "name": "Editorial Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Envelope open", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "engagement-02",
        "name": "Contemporary Floral",
        "category": "engagement",
        "description": "Soft floral washes with ink linework — fresh and romantic for a modern engagement.",
        "layout": "minimal",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Blush & Ink", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#e0703f"},
            {"id": "leaf", "name": "Sage & Paper", "bg": "#f8f3e9", "fg": "#1f1a14", "accent": "#3d7a4c"},
        ],
        "typographies": [
            {"id": "default", "name": "Romantic Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Flower bloom", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "engagement-03",
        "name": "Minimal Luxury",
        "category": "engagement",
        "description": "Quiet luxury: deep maroon field, single gold rule, no ornament — the ring speaks for itself.",
        "layout": "minimal",
        "photoSlots": ["hero"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Midnight Maroon", "bg": "#5c1a20", "fg": "#f8f3e9", "accent": "#c99a3c"},
        ],
        "typographies": [
            {"id": "default", "name": "Monotype Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Gold rule draw", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "engagement-04",
        "name": "Traditional Maroon",
        "category": "engagement",
        "description": "Deep maroon with nethi (border) motif and gold kolam corners — classic South Indian engagement.",
        "layout": "ceremonial",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Maroon & Gold", "bg": "#5c1a20", "fg": "#fdfbf6", "accent": "#c99a3c"},
        ],
        "typographies": [
            {"id": "default", "name": "Heritage Tamil", "display": "serif", "body": "tamil-first"},
        ],
        "animations": [
            {"id": "default", "name": "Border reveal", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "engagement-05",
        "name": "Romantic Photography",
        "category": "engagement",
        "description": "Full-bleed photo-led design with ink overlay and bilingual captions — your story first.",
        "layout": "festive",
        "photoSlots": ["hero", "gallery", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Photo & Sepia", "bg": "#2e271d", "fg": "#f8f3e9", "accent": "#ddb55f"},
            {"id": "mono", "name": "Ink Mono", "bg": "#14100c", "fg": "#fdfbf6", "accent": "#5c1a20"},
        ],
        "typographies": [
            {"id": "default", "name": "Caption Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Photo slide", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    # ================= BIRTHDAY (7) =================
    {
        "id": "birthday-01",
        "name": "Deepavali Lights",
        "category": "birthday",
        "description": "Festival light and marigold warmth for milestone birthdays — playful but restrained.",
        "layout": "festive",
        "photoSlots": ["hero", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Electric Violet & Sun", "bg": "#4c1d95", "fg": "#ffffff", "accent": "#fde047"},
            {"id": "coral", "name": "Sunset Coral & Cream", "bg": "#fff7ed", "fg": "#7c2d12", "accent": "#c2410c"},
        ],
        "typographies": [
            {"id": "default", "name": "Warm Display", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Lantern glow", "type": "fade"},
        ],
    },
    {
        "id": "birthday-02",
        "name": "Playful",
        "category": "birthday",
        "description": "Bright confetti dots, rounded corners and bubbly type — fun for any age birthday.",
        "layout": "festive",
        "photoSlots": ["hero", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Confetti", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#cf5427"},
            {"id": "night", "name": "Midnight Party", "bg": "#1f1a14", "fg": "#fdfbf6", "accent": "#e0703f"},
        ],
        "typographies": [
            {"id": "default", "name": "Bubble Display", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Confetti pop", "type": "fade"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "birthday-03",
        "name": "Elegant Milestone",
        "category": "birthday",
        "description": "Black-tie birthday with gold foil number, serif type and ivory vellum — 30th, 50th, 70th.",
        "layout": "editorial",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Black & Gold", "bg": "#14100c", "fg": "#fdfbf6", "accent": "#c99a3c"},
            {"id": "navy", "name": "Midnight Navy", "bg": "#2e271d", "fg": "#f8f3e9", "accent": "#ddb55f"},
        ],
        "typographies": [
            {"id": "default", "name": "Balloon Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Foil stamp", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "birthday-04",
        "name": "Kids Celebration",
        "category": "birthday",
        "description": "Primary colour blocks, playful motifs and big type — built for children's birthdays.",
        "layout": "festive",
        "photoSlots": ["hero", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Rainbow Day", "bg": "#f8f3e9", "fg": "#1f1a14", "accent": "#cf5427"},
            {"id": "candy", "name": "Candy Shop", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#e0703f"},
        ],
        "typographies": [
            {"id": "default", "name": "Marker Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Balloon rise", "type": "fade"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "birthday-05",
        "name": "Modern Minimal",
        "category": "birthday",
        "description": "One rule, one date, one name — Swiss minimalism for understated birthday celebrations.",
        "layout": "minimal",
        "photoSlots": ["hero"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Ink on Paper", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#5c1a20"},
        ],
        "typographies": [
            {"id": "default", "name": "Swiss Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Card slide", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "birthday-06",
        "name": "Photo-led",
        "category": "birthday",
        "description": "Polaroid-style photo grid with handwritten captions — memories as the invitation.",
        "layout": "festive",
        "photoSlots": ["hero", "gallery", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "White Frame", "bg": "#ffffff", "fg": "#2e271d", "accent": "#b4451f"},
            {"id": "cream", "name": "Cream Mount", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#96303a"},
        ],
        "typographies": [
            {"id": "default", "name": "Handwriting Pair", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Photo shuffle", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "birthday-07",
        "name": "Colourful Typography",
        "category": "birthday",
        "description": "Type as the hero — layered typographic composition in maroon, terracotta and ink.",
        "layout": "editorial",
        "photoSlots": ["portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Type & Tone", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#5c1a20"},
            {"id": "bold", "name": "Bold & Bright", "bg": "#5c1a20", "fg": "#fdfbf6", "accent": "#cf5427"},
        ],
        "typographies": [
            {"id": "default", "name": "Display Mix", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Type reveal", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    # ================= HOUSEWARMING (5) =================
    {
        "id": "housewarming-01",
        "name": "Gruhapravesam Threshold",
        "category": "housewarming",
        "description": "A welcoming threshold motif for grihapravesam — calm, traditional, clear.",
        "layout": "minimal",
        "photoSlots": ["hero"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Sage Botanical & Forest", "bg": "#f0fdf4", "fg": "#14532d", "accent": "#15803d"},
            {"id": "teal", "name": "Ocean Teal", "bg": "#0f766e", "fg": "#ffffff", "accent": "#fef08a"},
        ],
        "typographies": [
            {"id": "default", "name": "Quiet Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Door open", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "housewarming-02",
        "name": "Tamil Traditional",
        "category": "housewarming",
        "description": "Kolam threshold, mango leaf garland and turmeric dots — Tamil grihapravesam in full tradition.",
        "layout": "ceremonial",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Turmeric & Leaf", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#2f5d3a"},
            {"id": "maroon", "name": "Kumkum & Rice", "bg": "#5c1a20", "fg": "#f8f3e9", "accent": "#ddb55f"},
        ],
        "typographies": [
            {"id": "default", "name": "Traditional Tamil", "display": "serif", "body": "tamil-first"},
        ],
        "animations": [
            {"id": "default", "name": "Kolam draw", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "housewarming-03",
        "name": "Contemporary Home",
        "category": "housewarming",
        "description": "Architectural line drawing of a home entrance with clean sans type — modern housewarming.",
        "layout": "minimal",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Blueprint & Ink", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#2e271d"},
            {"id": "clay", "name": "Terracotta Home", "bg": "#f8f3e9", "fg": "#1f1a14", "accent": "#b4451f"},
        ],
        "typographies": [
            {"id": "default", "name": "Architect Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Line draw", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "housewarming-04",
        "name": "Floral",
        "category": "housewarming",
        "description": "Marigold and jasmine garlands frame the new home address — fresh and welcoming.",
        "layout": "festive",
        "photoSlots": ["hero", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Garland", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#cf5427"},
            {"id": "leaf", "name": "Leaf & Earth", "bg": "#2e271d", "fg": "#f8f3e9", "accent": "#3d7a4c"},
        ],
        "typographies": [
            {"id": "default", "name": "Garden Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Garland drape", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    {
        "id": "housewarming-05",
        "name": "Minimal",
        "category": "housewarming",
        "description": "Key icon, address, date — nothing else. For the host who lets the home speak.",
        "layout": "minimal",
        "photoSlots": [],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Key & Paper", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#96303a"},
        ],
        "typographies": [
            {"id": "default", "name": "Quiet Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Key turn", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    # ================= VERSATILE CELEBRATION / ANNIVERSARY (1) =================
    {
        "id": "celebration-01",
        "name": "Anniversary Thread",
        "category": "anniversary",
        "description": "A single gold thread runs through years — versatile anniversary design for any milestone.",
        "layout": "editorial",
        "photoSlots": ["hero", "gallery", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Thread & Ink", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#c99a3c"},
            {"id": "silver", "name": "Silver Jubilee", "bg": "#2e271d", "fg": "#f8f3e9", "accent": "#ddb55f"},
        ],
        "typographies": [
            {"id": "default", "name": "Anniversary Serif", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Thread draw", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
]


def _infer_design_system(t: dict[str, Any]) -> str:
    if t.get("designSystem"):
        return t["designSystem"]
    if t["layout"] == "festive":
        return "joyful-celebrations"
    if t["layout"] in ("editorial", "minimal"):
        return "modern-editorial"
    bg = (t.get("palettes") or [{}])[0].get("bg", "")
    if bg in ("#14100c", "#13312a", "#241123", "#232a3b", "#1e3a8a", "#1e1b4b", "#064e3b", "#4c1d95"):
        return "royal-luxury"
    return "tamil-heritage"


_DESIGNER_SWATCHES: list[dict[str, str]] = [
    {"id": "sapphire", "name": "Royal Sapphire & Gold", "bg": "#1e3a8a", "fg": "#ffffff", "accent": "#fbbf24"},
    {"id": "emerald", "name": "Emerald & Mint", "bg": "#064e3b", "fg": "#ffffff", "accent": "#6ee7b7"},
    {"id": "blush", "name": "Blush Rose & Berry", "bg": "#fff1f2", "fg": "#881337", "accent": "#be123c"},
    {"id": "lavender", "name": "Lavender & Plum", "bg": "#f5f3ff", "fg": "#3b0764", "accent": "#6d28d9"},
    {"id": "coral", "name": "Sunset Coral", "bg": "#fff7ed", "fg": "#7c2d12", "accent": "#c2410c"},
    {"id": "sage", "name": "Sage Botanical", "bg": "#f0fdf4", "fg": "#14532d", "accent": "#15803d"},
    {"id": "teal", "name": "Ocean Teal & Sun", "bg": "#0f766e", "fg": "#ffffff", "accent": "#fef08a"},
    {"id": "indigo", "name": "Midnight Indigo", "bg": "#1e1b4b", "fg": "#ffffff", "accent": "#a5b4fc"},
    {"id": "crisp", "name": "Crisp White & Cobalt", "bg": "#ffffff", "fg": "#0f172a", "accent": "#2563eb"},
]


def _enrich_palettes(palettes: list[dict[str, str]]) -> list[dict[str, str]]:
    existing_ids = {p["id"] for p in palettes}
    existing_bgs = {p["bg"].lower() for p in palettes}
    out = list(palettes)
    for sw in _DESIGNER_SWATCHES:
        if len(out) >= 6:
            break
        if sw["id"] not in existing_ids and sw["bg"].lower() not in existing_bgs:
            out.append(sw)
            existing_ids.add(sw["id"])
            existing_bgs.add(sw["bg"].lower())
    return out


TEMPLATES: list[dict[str, Any]] = [
    {
        **t,
        "palettes": _enrich_palettes(t.get("palettes", [])),
        "designSystem": _infer_design_system(t),
        "format": t.get("format", "portrait"),
    }
    for t in (_BASE_TEMPLATES + EXPANDED_TEMPLATES)
]


def get_template(template_id: str) -> dict[str, Any] | None:
    for t in TEMPLATES:
        if t["id"] == template_id:
            return t
    return None


def templates_for_category(category: str) -> list[dict[str, Any]]:
    return [t for t in TEMPLATES if t["category"] == category]