"""Five seeded templates across four categories (CBR / founder decision: 4 categories, 5 templates).

A template is a renderer over the template-independent content document (FR-EDIT-002).
Design language: original 'Kolam & Ink' direction — no generic gradients, curated options only.
"""
from typing import Any

TEMPLATES: list[dict[str, Any]] = [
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
            {"id": "default", "name": "Maroon & Gold", "bg": "#5c1a20", "fg": "#f8f3e9", "accent": "#c99a3c"},
            {"id": "ivory", "name": "Ivory & Leaf", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#2f5d3a"},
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
            {"id": "default", "name": "Turmeric & Ink", "bg": "#f8f3e9", "fg": "#1f1a14", "accent": "#b4451f"},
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
        "id": "engagement-01",
        "name": "Taali Tie",
        "category": "engagement",
        "description": "The talli moment, framed in terracotta and rice paper — warm, modern, bilingual.",
        "layout": "ceremonial",
        "photoSlots": ["hero", "portrait"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": True,
        "palettes": [
            {"id": "default", "name": "Terracotta Dusk", "bg": "#b4451f", "fg": "#fdfbf6", "accent": "#ddb55f"},
            {"id": "paper", "name": "Rice Paper", "bg": "#fdfbf6", "fg": "#2e271d", "accent": "#b4451f"},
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
        "id": "birthday-01",
        "name": "Deepavali Lights",
        "category": "birthday",
        "description": "Festival light and marigold warmth for milestone birthdays — playful but restrained.",
        "layout": "festive",
        "photoSlots": ["hero", "gallery"],
        "supportsWishes": True,
        "supportsMultipleCeremonies": False,
        "palettes": [
            {"id": "default", "name": "Festival Night", "bg": "#1f1a14", "fg": "#f8f3e9", "accent": "#ddb55f"},
            {"id": "marigold", "name": "Marigold", "bg": "#f8f3e9", "fg": "#2e271d", "accent": "#cf5427"},
        ],
        "typographies": [
            {"id": "default", "name": "Warm Display", "display": "serif", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Lantern glow", "type": "fade"},
        ],
    },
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
            {"id": "default", "name": "Clay & Cream", "bg": "#fdfbf6", "fg": "#1f1a14", "accent": "#96303a"},
        ],
        "typographies": [
            {"id": "default", "name": "Quiet Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Door open", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
]


def get_template(template_id: str) -> dict[str, Any] | None:
    for t in TEMPLATES:
        if t["id"] == template_id:
            return t
    return None


def templates_for_category(category: str) -> list[dict[str, Any]]:
    return [t for t in TEMPLATES if t["category"] == category]
