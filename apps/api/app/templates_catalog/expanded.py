"""Expanded catalog of 60+ distinct templates across 20 occasions and 4 design systems.

Each entry specifies:
- category (occasion slug)
- designSystem: tamil-heritage | modern-editorial | joyful-celebrations | royal-luxury
- layout: ceremonial | editorial | minimal | festive
- format: portrait | landscape | square | suite
"""
from typing import Any

# Reusable palette & typography sets per design system (each template still varies composition/slots/motion)
_PALETTES: dict[str, list[dict[str, str]]] = {
    "tamil-heritage": [
        {"id": "default", "name": "Forest Emerald & Gold", "bg": "#0f3d2e", "fg": "#ffffff", "accent": "#e5c158"},
        {"id": "coral", "name": "Festive Coral & Gold", "bg": "#b84a27", "fg": "#ffffff", "accent": "#fef08a"},
        {"id": "rose", "name": "Blush Rose & Berry", "bg": "#fff1f2", "fg": "#881337", "accent": "#be123c"},
        {"id": "crimson", "name": "Garnet & Brass", "bg": "#7f1d1d", "fg": "#ffffff", "accent": "#fde68a"},
        {"id": "sage", "name": "Botanical Sage", "bg": "#f2f6f0", "fg": "#1b3b2b", "accent": "#166534"},
        {"id": "alabaster", "name": "Alabaster & Emerald", "bg": "#ffffff", "fg": "#111111", "accent": "#0f5132"},
    ],
    "modern-editorial": [
        {"id": "default", "name": "Alabaster & Emerald", "bg": "#ffffff", "fg": "#111111", "accent": "#0f5132"},
        {"id": "sage", "name": "Botanical Sage", "bg": "#f2f6f0", "fg": "#1b3b2b", "accent": "#166534"},
        {"id": "peach", "name": "Warm Peach & Clay", "bg": "#fff7ed", "fg": "#7c2d12", "accent": "#c2410c"},
        {"id": "obsidian", "name": "Obsidian & Brass", "bg": "#141413", "fg": "#ffffff", "accent": "#e5b84b"},
        {"id": "rose", "name": "Rose Quartz", "bg": "#fff1f2", "fg": "#881337", "accent": "#be123c"},
        {"id": "teal", "name": "Ocean Teal", "bg": "#0d5c63", "fg": "#ffffff", "accent": "#fde047"},
    ],
    "joyful-celebrations": [
        {"id": "default", "name": "Festive Coral & Gold", "bg": "#b84a27", "fg": "#ffffff", "accent": "#fef08a"},
        {"id": "teal", "name": "Ocean Teal & Sun", "bg": "#0d5c63", "fg": "#ffffff", "accent": "#fde047"},
        {"id": "rose", "name": "Blush Rose & Berry", "bg": "#fff1f2", "fg": "#881337", "accent": "#be123c"},
        {"id": "peach", "name": "Warm Peach & Clay", "bg": "#fff7ed", "fg": "#7c2d12", "accent": "#c2410c"},
        {"id": "sage", "name": "Mint Botanical", "bg": "#f2f6f0", "fg": "#1b3b2b", "accent": "#166534"},
        {"id": "emerald", "name": "Emerald Jewel", "bg": "#0f3d2e", "fg": "#ffffff", "accent": "#e5c158"},
    ],
    "royal-luxury": [
        {"id": "default", "name": "Forest Emerald & Gold", "bg": "#0f3d2e", "fg": "#ffffff", "accent": "#e5c158"},
        {"id": "crimson", "name": "Garnet Crimson & Brass", "bg": "#7f1d1d", "fg": "#ffffff", "accent": "#fde68a"},
        {"id": "obsidian", "name": "Obsidian Noir & Brass", "bg": "#141413", "fg": "#ffffff", "accent": "#e5b84b"},
        {"id": "teal", "name": "Peacock Teal & Gold", "bg": "#0d5c63", "fg": "#ffffff", "accent": "#fde047"},
        {"id": "rose", "name": "Blush Rose & Berry", "bg": "#fff1f2", "fg": "#881337", "accent": "#be123c"},
        {"id": "alabaster", "name": "Pearl & Forest Ink", "bg": "#ffffff", "fg": "#111111", "accent": "#0f5132"},
    ],
}

_SYSTEM_DEFAULTS: dict[str, dict[str, Any]] = {
    "tamil-heritage": {
        "layout": "ceremonial",
        "typographies": [
            {"id": "default", "name": "Editorial Serif", "display": "serif", "body": "sans"},
            {"id": "classic", "name": "Tamil First Pairing", "display": "serif", "body": "tamil-first"},
        ],
        "animations": [
            {"id": "default", "name": "Kolam unfold", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    "modern-editorial": {
        "layout": "editorial",
        "typographies": [
            {"id": "default", "name": "Editorial Serif", "display": "serif", "body": "sans"},
            {"id": "clean", "name": "Modern Sans", "display": "sans", "body": "sans"},
        ],
        "animations": [
            {"id": "default", "name": "Paper slide", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    "joyful-celebrations": {
        "layout": "festive",
        "typographies": [
            {"id": "default", "name": "Festive Serif", "display": "serif", "body": "sans"},
            {"id": "playful", "name": "Bright Bilingual", "display": "sans", "body": "tamil-first"},
        ],
        "animations": [
            {"id": "default", "name": "Petal & confetti pop", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
    "royal-luxury": {
        "layout": "ceremonial",
        "typographies": [
            {"id": "default", "name": "Heirloom Serif", "display": "serif", "body": "sans"},
            {"id": "royal", "name": "Royal Tamil Pairing", "display": "serif", "body": "tamil-first"},
        ],
        "animations": [
            {"id": "default", "name": "Regal gate reveal", "type": "css3d"},
            {"id": "simple", "name": "Gentle fade", "type": "fade"},
        ],
    },
}


def _tpl(
    tid: str,
    name: str,
    category: str,
    design_system: str,
    description: str,
    *,
    layout: str | None = None,
    fmt: str = "portrait",
    photo_slots: list[str] | None = None,
    multi: bool = True,
    wishes: bool = True,
) -> dict[str, Any]:
    defaults = _SYSTEM_DEFAULTS[design_system]
    return {
        "id": tid,
        "name": name,
        "category": category,
        "designSystem": design_system,
        "format": fmt,
        "description": description,
        "layout": layout or defaults["layout"],
        "photoSlots": photo_slots if photo_slots is not None else ["hero", "portrait"],
        "supportsWishes": wishes,
        "supportsMultipleCeremonies": multi,
        "palettes": _PALETTES[design_system],
        "typographies": defaults["typographies"],
        "animations": defaults["animations"],
    }


EXPANDED_TEMPLATES: list[dict[str, Any]] = [
    # Wedding additions (3 -> 10 total)
    _tpl("wedding-08", "Madurai Mandapam Suite", "wedding", "tamil-heritage",
         "Multi-card South Indian wedding suite with temple gopuram crest and brass-lamp ceremony cards.",
         fmt="suite", photo_slots=["hero", "portrait", "gallery"]),
    _tpl("wedding-09", "Coromandel Monochrome", "wedding", "modern-editorial",
         "Asymmetric magazine wedding spread pairing stark ivory whitespace with Tamil serif headlines.",
         fmt="landscape", photo_slots=["hero", "gallery"]),
    _tpl("wedding-10", "Nizam Emerald Foil", "wedding", "royal-luxury",
         "Deep emerald & burnished gold heirloom wedding invitation with embossed monogram medallion.",
         fmt="suite", photo_slots=["hero", "portrait", "gallery"]),

    # Engagement additions (2 -> 8 total)
    _tpl("engagement-07", "Nichayathartham Tambulam", "engagement", "tamil-heritage",
         "Traditional betrothal card featuring betel-leaf and sandalwood motifs with bilingual muhurtham card.",
         fmt="portrait", photo_slots=["hero"]),
    _tpl("engagement-08", "Velvet Ring Crest", "engagement", "royal-luxury",
         "Midnight-plum luxury engagement card with antique gold double borders and square archival frame.",
         fmt="square", photo_slots=["hero", "portrait"]),

    # Birthday additions (2 -> 8 total)
    _tpl("birthday-07", "Sixtieth Sashtiabdapoorthi", "birthday", "tamil-heritage",
         "Dignified 60th & 80th birthday blessing invitation with temple kalasam crest and family schedule.",
         fmt="suite", photo_slots=["hero", "portrait"], multi=True),
    _tpl("birthday-08", "Marigold Confetti", "birthday", "joyful-celebrations",
         "Vibrant milestone birthday card with playful botanical garlands and quick single-tap RSVP.",
         fmt="square", photo_slots=["hero", "gallery"], multi=False),

    # Housewarming additions (2 -> 7 total)
    _tpl("housewarming-06", "Vasakal Mango Toranam", "housewarming", "tamil-heritage",
         "Sacred Grihapravesam invitation adorned with mango-leaf toranam and auspicious morning muhurtham pillar.",
         fmt="portrait", photo_slots=["hero"], multi=True),
    _tpl("housewarming-07", "Courtyard Sunlit Grid", "housewarming", "modern-editorial",
         "Minimal architectural housewarming card with crisp venue map card and breakfast timings.",
         layout="minimal", fmt="landscape", photo_slots=[], multi=False),

    # Anniversary (3)
    _tpl("anniversary-01", "Golden Jubilee Foil", "anniversary", "royal-luxury",
         "25th and 50th anniversary heirloom card with antique gold monogram and tribute timeline.",
         fmt="suite", photo_slots=["hero", "portrait", "gallery"]),
    _tpl("anniversary-02", "Vows Revisited", "anniversary", "modern-editorial",
         "Photo-first editorial anniversary dinner invitation with clean timeline and guest wishes.",
         fmt="portrait", photo_slots=["hero", "gallery"], multi=False),
    _tpl("anniversary-03", "Jasmine & Silver", "anniversary", "tamil-heritage",
         "Warm ivory & maroon family anniversary invitation welcoming relatives for dinner and blessings.",
         fmt="landscape", photo_slots=["hero"]),

    # Baby shower / Seemantham (4)
    _tpl("baby-shower-01", "Valaikappu Bangle Crest", "baby-shower", "tamil-heritage",
         "Authentic Tamil Seemantham & Valaikappu invitation with glass-bangle motif and turmeric-ivory palette.",
         fmt="portrait", photo_slots=["hero"]),
    _tpl("baby-shower-02", "Lotus Cradle Mornings", "baby-shower", "joyful-celebrations",
         "Playful pastel-warm cream baby shower invitation with floral garland and family brunch RSVP.",
         fmt="square", photo_slots=["hero", "portrait"], multi=False),
    _tpl("baby-shower-03", "Little Star Editorial", "baby-shower", "modern-editorial",
         "Minimal modern baby shower announcement with restrained serif typography and gift-free note.",
         layout="minimal", fmt="portrait", photo_slots=[], multi=False),
    _tpl("baby-shower-04", "Kanjivaram Blessing", "baby-shower", "royal-luxury",
         "Regal silk-inspired Seemantham card with gold border and multi-ceremony family schedule.",
         fmt="suite", photo_slots=["hero", "portrait"]),

    # Naming ceremony (3)
    _tpl("naming-ceremony-01", "Thottil & Cradle", "naming-ceremony", "tamil-heritage",
         "Traditional cradle and naming ceremony card (Peyar Soottu Vizha) with elder blessings line.",
         fmt="portrait", photo_slots=["hero"]),
    _tpl("naming-ceremony-02", "Sunny Alphabet", "naming-ceremony", "joyful-celebrations",
         "Cheerful naming ceremony card with peacock-teal accents and morning feast details.",
         fmt="square", photo_slots=["hero", "portrait"], multi=False),
    _tpl("naming-ceremony-03", "Quiet Heirloom Name", "naming-ceremony", "modern-editorial",
         "Typographic baby naming invitation highlighting the child's name in Tamil and English.",
         layout="minimal", fmt="landscape", photo_slots=[], multi=False),

    # Ear piercing / Kaadhu Kuthu (3)
    _tpl("ear-piercing-01", "Kaadhu Kuthu Vizha", "ear-piercing", "tamil-heritage",
         "Sacred Tamil ear-piercing ceremony invitation with temple bells motif and family feast schedule.",
         fmt="suite", photo_slots=["hero", "portrait"]),
    _tpl("ear-piercing-02", "Little Peacock Studs", "ear-piercing", "joyful-celebrations",
         "Joyful family invitation for Kaadhu Kuthu and Mottai ceremony at temple or mandapam.",
         fmt="portrait", photo_slots=["hero"]),
    _tpl("ear-piercing-03", "Chettinad Brass Lamps", "ear-piercing", "royal-luxury",
         "Rich emerald & brass ceremonial suite designed for grand extended-family gatherings.",
         fmt="suite", photo_slots=["hero", "portrait", "gallery"]),

    # Half-saree / Pattu Pavadai / Coming of age (3)
    _tpl("half-saree-01", "Manjal Neerattu Vizha", "half-saree", "tamil-heritage",
         "Traditional half-saree ceremony card featuring jasmine garlands, kolam corners and maternal uncle tribute.",
         fmt="suite", photo_slots=["hero", "portrait", "gallery"]),
    _tpl("half-saree-02", "Silk & Marigold", "half-saree", "joyful-celebrations",
         "Vibrant celebration card showcasing portrait photography and bilingual ceremony timings.",
         fmt="portrait", photo_slots=["hero", "portrait"]),
    _tpl("half-saree-03", "Zari Border Heirloom", "half-saree", "royal-luxury",
         "Gold-foil bordered half-saree function suite with evening reception card.",
         fmt="suite", photo_slots=["hero", "portrait"]),

    # Reception (3)
    _tpl("reception-01", "Evening Candlelight", "reception", "royal-luxury",
         "Deep emerald & antique gold reception invitation tailored for evening dinner & music.",
         fmt="portrait", photo_slots=["hero", "gallery"], multi=False),
    _tpl("reception-02", "City Lawn Soiree", "reception", "modern-editorial",
         "Contemporary magazine-layout reception card with clean dress code and valet map links.",
         fmt="landscape", photo_slots=["hero"], multi=False),
    _tpl("reception-03", "Nadaswaram & Lights", "reception", "tamil-heritage",
         "Warm maroon & ivory post-wedding reception invitation welcoming friends and colleagues.",
         fmt="portrait", photo_slots=["hero", "portrait"], multi=False),

    # Religious celebrations (3)
    _tpl("religious-01", "Pooja & Homam", "religious", "tamil-heritage",
         "Sacred Ganapathi Homam, Ayushya Homam or Satyanarayana Pooja card with sankalpam time.",
         fmt="portrait", photo_slots=[], multi=True),
    _tpl("religious-02", "Temple Annadhanam", "religious", "tamil-heritage",
         "Devotional temple festival & prasadham invitation with clear location map and timings.",
         fmt="landscape", photo_slots=["hero"], multi=True),
    _tpl("religious-03", "Sacred Lamp Minimal", "religious", "modern-editorial",
         "Quiet paper invitation for prayer gatherings, memorials or serene spiritual ceremonies.",
         layout="minimal", fmt="portrait", photo_slots=[], multi=False),

    # Festivals (3)
    _tpl("festival-01", "Pongal Thiruvizha", "festival", "tamil-heritage",
         "Sunlit sugarcane & kolam Pongal community celebration invitation in Tamil and English.",
         fmt="square", photo_slots=["hero"], multi=True),
    _tpl("festival-02", "Deepavali Lights", "festival", "joyful-celebrations",
         "Warm brass-lamp & marigold Deepavali get-together invitation with family potluck RSVP.",
         fmt="portrait", photo_slots=["hero", "gallery"], multi=False),
    _tpl("festival-03", "Navaratri Golu", "festival", "royal-luxury",
         "Traditional Golu & Thamboolam evening invitation with daily sloka & visiting hours.",
         fmt="suite", photo_slots=["hero"], multi=True),

    # Retirement (3)
    _tpl("retirement-01", "Chapters & Gratitude", "retirement", "modern-editorial",
         "Dignified editorial retirement dinner invitation celebrating decades of service.",
         fmt="portrait", photo_slots=["hero", "portrait"], multi=False),
    _tpl("retirement-02", "Honour & Fellowship", "retirement", "royal-luxury",
         "Gold-trimmed farewell & felicitation evening invitation for colleagues and family.",
         fmt="landscape", photo_slots=["hero"], multi=False),
    _tpl("retirement-03", "Family Tribute", "retirement", "tamil-heritage",
         "Warm bilingual retirement celebration welcoming friends and relatives home.",
         fmt="portrait", photo_slots=["hero"], multi=False),

    # Graduation (3)
    _tpl("graduation-01", "Convocation Milestone", "graduation", "modern-editorial",
         "Crisp editorial graduation party invitation with ceremony & dinner schedule.",
         fmt="portrait", photo_slots=["hero", "gallery"], multi=False),
    _tpl("graduation-02", "Cap & Confetti", "graduation", "joyful-celebrations",
         "Energetic graduation celebration card for classmates, friends and proud families.",
         fmt="square", photo_slots=["hero"], multi=False),
    _tpl("graduation-03", "Scholar Crest", "graduation", "royal-luxury",
         "Formal academic achievement dinner card with embossed crest and RSVP.",
         fmt="portrait", photo_slots=["hero"], multi=False),

    # College events (3)
    _tpl("college-01", "Cultural Fest Symposium", "college", "joyful-celebrations",
         "Multi-session college cultural & technical fest schedule card with venue map.",
         fmt="landscape", photo_slots=["hero"], multi=True),
    _tpl("college-02", "Alumni & Freshers", "college", "modern-editorial",
         "Clean editorial campus gathering invitation with multi-hall schedule.",
         fmt="portrait", photo_slots=["hero"], multi=True),
    _tpl("college-03", "Department Convocation", "college", "royal-luxury",
         "Formal auditorium ceremony card for college annual day and awards.",
         fmt="portrait", photo_slots=[], multi=True),

    # Corporate events (3)
    _tpl("corporate-01", "Executive Townhall", "corporate", "modern-editorial",
         "Restrained architectural corporate invitation with agenda pillars and venue directions.",
         layout="minimal", fmt="landscape", photo_slots=[], multi=True, wishes=False),
    _tpl("corporate-02", "Annual Gala Awards", "corporate", "royal-luxury",
         "Emerald & gold black-tie corporate gala and recognition night invitation.",
         fmt="portrait", photo_slots=["hero"], multi=True, wishes=False),
    _tpl("corporate-03", "Product Launch Evening", "corporate", "modern-editorial",
         "Modern editorial launch showcase invitation with keynote and networking schedule.",
         fmt="square", photo_slots=["hero", "gallery"], multi=True, wishes=False),

    # Shop inauguration (3)
    _tpl("inauguration-01", "Pudhu Kadai Thirappu Vizha", "inauguration", "tamil-heritage",
         "Auspicious South Indian shop & office opening invitation with morning pooja and ribbon-cutting times.",
         fmt="portrait", photo_slots=["hero"], multi=True),
    _tpl("inauguration-02", "Grand Studio Opening", "inauguration", "modern-editorial",
         "Contemporary boutique or studio launch card with street map and open-house hours.",
         fmt="landscape", photo_slots=["hero", "gallery"], multi=False),
    _tpl("inauguration-03", "Flagship Ribbon & Gold", "inauguration", "royal-luxury",
         "Jewel-toned business inauguration invitation for VIP guests and partners.",
         fmt="suite", photo_slots=["hero"], multi=True),

    # Reunion (3)
    _tpl("reunion-01", "Batch of Memories", "reunion", "joyful-celebrations",
         "Warm nostalgic school or college batch reunion card with multi-day itinerary.",
         fmt="suite", photo_slots=["hero", "gallery"], multi=True),
    _tpl("reunion-02", "Kudumba Sangamam", "reunion", "tamil-heritage",
         "Extended-family reunion & ancestral temple gathering card in Tamil and English.",
         fmt="portrait", photo_slots=["hero", "portrait"], multi=True),
    _tpl("reunion-03", "Decade Dinner", "reunion", "modern-editorial",
         "Clean photographic reunion invitation with evening dinner RSVP.",
         fmt="landscape", photo_slots=["hero"], multi=False),

    # Conferences (3)
    _tpl("conference-01", "Summit & Keynotes", "conference", "modern-editorial",
         "Structured multi-session conference invitation with track schedule and campus directions.",
         layout="minimal", fmt="landscape", photo_slots=[], multi=True, wishes=False),
    _tpl("conference-02", "Design & Craft Forum", "conference", "modern-editorial",
         "Editorial speaker-series invitation with crisp typography and registration count.",
         fmt="portrait", photo_slots=["hero"], multi=True, wishes=False),
    _tpl("conference-03", "Leadership Conclave", "conference", "royal-luxury",
         "Formal executive summit invitation with dark emerald framing.",
         fmt="portrait", photo_slots=[], multi=True, wishes=False),

    # Sports events (3)
    _tpl("sports-01", "Tournament Finals", "sports", "joyful-celebrations",
         "Energetic sports day, cricket or marathon tournament invitation with match schedule & ground map.",
         fmt="landscape", photo_slots=["hero"], multi=True, wishes=False),
    _tpl("sports-02", "Annual Athletic Meet", "sports", "modern-editorial",
         "Clean track-and-field schedule card for schools, clubs and community leagues.",
         layout="minimal", fmt="portrait", photo_slots=[], multi=True, wishes=False),
    _tpl("sports-03", "Champions Trophy Night", "sports", "royal-luxury",
         "Sports awards & trophy presentation dinner invitation.",
         fmt="portrait", photo_slots=["hero"], multi=False, wishes=True),
]
