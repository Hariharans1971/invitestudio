"""Template catalogue routes (FR-TPL-001..004). Anonymous browsing allowed."""
from fastapi import APIRouter, HTTPException

from ..templates_registry import TEMPLATES, get_template

router = APIRouter(prefix="/api/templates", tags=["templates"])


def _public_template(t: dict) -> dict:
    return {k: t[k] for k in ("id", "name", "category", "description", "layout", "photoSlots",
                              "supportsWishes", "supportsMultipleCeremonies", "palettes",
                              "typographies", "animations")}


@router.get("")
def list_templates(category: str | None = None):
    items = TEMPLATES if category is None else [t for t in TEMPLATES if t["category"] == category]
    return {"templates": [_public_template(t) for t in items]}


@router.get("/{template_id}")
def get_template_details(template_id: str):
    t = get_template(template_id)
    if t is None:
        raise HTTPException(status_code=404, detail="Template not found")
    return {"template": _public_template(t)}
