"""Template catalogue routes (FR-TPL-001..004).

Public visitors may view the curated 5-card showcase (/api/templates/showcase).
The full template library requires an authenticated host session.
"""
from fastapi import APIRouter, Depends, HTTPException

from ..models import User
from ..security import require_user
from ..templates_registry import TEMPLATES, get_template

router = APIRouter(prefix="/api/templates", tags=["templates"])

SHOWCASE_IDS = (
    "wedding-01",
    "engagement-01",
    "birthday-01",
    "housewarming-01",
    "celebration-01",
)


def _public_template(t: dict) -> dict:
    return {
        k: t[k]
        for k in (
            "id",
            "name",
            "category",
            "designSystem",
            "format",
            "description",
            "layout",
            "photoSlots",
            "supportsWishes",
            "supportsMultipleCeremonies",
            "palettes",
            "typographies",
            "animations",
        )
    }


@router.get("/showcase")
def showcase_templates():
    """Curated 5-card showcase for the public marketing site."""
    items = [t for tid in SHOWCASE_IDS if (t := get_template(tid)) is not None]
    return {"templates": [_public_template(t) for t in items]}


@router.get("")
def list_templates(category: str | None = None, _user: User = Depends(require_user)):
    items = TEMPLATES if category is None else [t for t in TEMPLATES if t["category"] == category]
    return {"templates": [_public_template(t) for t in items]}


@router.get("/{template_id}")
def get_template_details(template_id: str, _user: User = Depends(require_user)):
    t = get_template(template_id)
    if t is None:
        raise HTTPException(status_code=404, detail="Template not found")
    return {"template": _public_template(t)}
