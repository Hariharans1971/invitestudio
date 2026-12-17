"""AI Cultural Assistant (Phase 16): Tamil & English wording, greetings and proofreading.

- Server-side credentials only (optional OpenRouter API key); deterministic cultural
  fallback when no external key is configured.
- Never receives private guest data.
- Outputs structured suggestions for explicit host review before applying.
"""
import json
import urllib.error
import urllib.request

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field

from ..config import get_settings
from ..models import User
from ..rate_limit import enforce_rate_limit
from ..security import require_user

router = APIRouter(prefix="/api/assist", tags=["assist"])


class AssistRequest(BaseModel):
    category: str = Field(default="wedding", max_length=40)
    names_en: str = Field(default="", max_length=100)
    names_ta: str = Field(default="", max_length=100)
    tone: str = Field(default="traditional", pattern="^(traditional|warm|editorial|festive)$")
    ceremony_names: list[str] = Field(default_factory=list, max_length=6)


_GREETINGS: dict[str, dict[str, dict[str, str]]] = {
    "wedding": {
        "traditional": {
            "en": "With the blessings of our elders and families, we joyfully invite you to grace the auspicious wedding ceremony.",
            "ta": "பெற்றோர் மற்றும் பெரியோர்களின் நல்லாசியுடன் நடைபெறும் எங்கள் இல்லத் திருமண விழாவிற்கு அன்புடன் அழைக்கிறோம்.",
        },
        "warm": {
            "en": "Come celebrate love, laughter and a lifetime together with our family and dearest friends.",
            "ta": "அன்பும் மகிழ்ச்சியும் நிறைந்த எங்கள் திருமண நாளில் உங்கள் குடும்பத்துடன் கலந்துகொள்ள அன்புடன் அழைக்கிறோம்.",
        },
        "editorial": {
            "en": "Two families, one celebration. Join us as we begin our next chapter together.",
            "ta": "இரு குடும்பங்கள் இணையும் இனிய திருமண விழாவில் உங்கள் வருகையை எதிர்பார்க்கிறோம்.",
        },
        "festive": {
            "en": "Music, blessings and a feast to remember — we cannot wait to celebrate with you!",
            "ta": "மங்கல இசையும் மகிழ்ச்சியும் பொங்கும் எங்கள் திருமண விழாவிற்கு வருக!",
        },
    },
    "housewarming": {
        "traditional": {
            "en": "With heartfelt gratitude, we invite you and your family to our Grihapravesam and lunch.",
            "ta": "இறையருளுடன் எங்கள் புதுமனை புகுவிழா (கிருகப் பிரவேசம்) மற்றும் விருந்தில் கலந்துகொள்ள அன்புடன் அழைக்கிறோம்.",
        },
        "warm": {
            "en": "Our new home is ready — come fill its rooms with your blessings and company.",
            "ta": "எங்கள் புதிய இல்லத்திற்கு உங்கள் வருகையும் ஆசியும் வளம் சேர்க்க அன்புடன் அழைக்கிறோம்.",
        },
        "editorial": {
            "en": "A new threshold, warm coffee and familiar faces. Join us for our housewarming morning.",
            "ta": "புதிய இல்லத்தில் இனிதே தொடங்கும் எங்கள் காலை விழாவிற்கு வருக!",
        },
        "festive": {
            "en": "Come celebrate our new beginnings with morning pooja, kolam and festive lunch.",
            "ta": "மங்கள ஆரத்தியுடன் எங்கள் புதுமனை விழாவில் பங்கேற்க அன்புடன் அழைக்கிறோம்.",
        },
    },
}


def _fallback_suggestions(body: AssistRequest) -> dict:
    names_en = body.names_en.strip() or "our family"
    names_ta = body.names_ta.strip() or "எங்கள் குடும்பத்தார்"
    cat_key = body.category if body.category in _GREETINGS else "wedding"
    greeting = _GREETINGS[cat_key].get(body.tone, _GREETINGS[cat_key]["traditional"])
    cat_label = body.category.replace("-", " ").title()

    missing_tips: list[str] = []
    if not body.names_en.strip():
        missing_tips.append("Consider adding English names for out-of-town guests.")
    if not body.names_ta.strip():
        missing_tips.append("Consider adding Tamil names for elders and family relatives.")
    if not body.ceremony_names:
        missing_tips.append("Add at least one ceremony with start/end times and a venue.")

    return {
        "source": "cultural-fallback",
        "titleSuggestion": f"{names_en} — {cat_label}",
        "greeting": greeting,
        "familyLineSuggestion": {
            "en": "Soliciting your gracious presence and blessings",
            "ta": "உங்கள் அன்பான வருகையையும் நல்லாசியையும் நாடுகிறோம்",
        },
        "proofreadNotes": missing_tips or ["Bilingual fields look clear and respectful."],
        "recommendedTone": body.tone,
        "requiresUserReview": True,
    }


def _call_openrouter(body: AssistRequest, api_key: str, model: str) -> dict | None:
    prompt = {
        "task": "Suggest culturally authentic Tamil and English invitation wording without inventing dates, venues or personal details.",
        "category": body.category,
        "tone": body.tone,
        "names_en": body.names_en,
        "names_ta": body.names_ta,
        "ceremonies": body.ceremony_names,
        "schema": {
            "titleSuggestion": "string",
            "greeting": {"en": "string", "ta": "string"},
            "familyLineSuggestion": {"en": "string", "ta": "string"},
            "proofreadNotes": ["string"],
        },
    }
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=json.dumps(
            {
                "model": model,
                "response_format": {"type": "json_object"},
                "messages": [
                    {
                        "role": "system",
                        "content": (
                            "You are a respectful South Indian Tamil & English invitation copy editor. "
                            "Return valid JSON matching the requested schema. Never invent dates, addresses or phone numbers."
                        ),
                    },
                    {"role": "user", "content": json.dumps(prompt, ensure_ascii=False)},
                ],
                "max_tokens": 350,
            }
        ).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
        text = raw["choices"][0]["message"]["content"]
        parsed = json.loads(text)
        if not isinstance(parsed.get("greeting"), dict):
            return None
        return {
            "source": "openrouter",
            "titleSuggestion": str(parsed.get("titleSuggestion") or "")[:100],
            "greeting": {
                "en": str(parsed["greeting"].get("en") or "")[:300],
                "ta": str(parsed["greeting"].get("ta") or "")[:300],
            },
            "familyLineSuggestion": {
                "en": str((parsed.get("familyLineSuggestion") or {}).get("en") or "")[:180],
                "ta": str((parsed.get("familyLineSuggestion") or {}).get("ta") or "")[:180],
            },
            "proofreadNotes": [str(x)[:180] for x in (parsed.get("proofreadNotes") or [])[:4]],
            "recommendedTone": body.tone,
            "requiresUserReview": True,
        }
    except (urllib.error.URLError, urllib.error.HTTPError, KeyError, ValueError, TypeError):
        return None


@router.post("/suggest")
def suggest_wording(
    body: AssistRequest,
    request: Request,
    _user: User = Depends(require_user),
):
    enforce_rate_limit(request, "assist:suggest", 20)
    settings = get_settings()
    if settings.openrouter_api_key:
        ai_out = _call_openrouter(body, settings.openrouter_api_key, settings.openrouter_model)
        if ai_out is not None:
            return {"suggestion": ai_out}
    return {"suggestion": _fallback_suggestions(body)}
