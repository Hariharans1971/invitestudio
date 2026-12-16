"""Smart template switching mirror of packages/invitation-core/src/switching.ts.

Content preservation: incompatible fields are preserved hidden, never deleted (FR-SWITCH-002).
Post-payment cross-category switches are blocked (FR-SWITCH-009).
"""
from typing import Any


def preview_switch(content: dict, target: dict, published: bool) -> dict:
    preserved_hidden: list[str] = []
    preserved_photos: list[str] = []

    if not target.get("supportsWishes") and content.get("wishesEnabled"):
        preserved_hidden.append("wishes")
    if not target.get("supportsMultipleCeremonies") and len(content.get("ceremonies", [])) > 1:
        preserved_hidden.append("ceremonies[1..]")

    slots = set(target.get("photoSlots", []))
    for photo in content.get("photos", []):
        if photo.get("role") not in slots:
            preserved_photos.append(photo.get("id", ""))

    cross_category = target.get("category") != content.get("category")
    return {
        "fromTemplateId": (content.get("appearance") or {}).get("templateId"),
        "toTemplateId": target.get("id"),
        "preservedHidden": preserved_hidden,
        "preservedPhotos": preserved_photos,
        "crossCategory": cross_category,
        "blockedPostPayment": published and cross_category,
    }


def apply_switch(content: dict, target: dict) -> dict:
    """Content is preserved; only appearance and photo roles are remapped."""
    slots = target.get("photoSlots", ["hero"])
    photos = []
    for i, photo in enumerate(content.get("photos", [])):
        remapped = dict(photo)
        remapped["role"] = slots[min(i, len(slots) - 1)]
        photos.append(remapped)
    appearance = dict(content.get("appearance") or {})
    appearance.update({"templateId": target.get("id"), "paletteId": "default",
                       "typographyId": "default", "animationId": "default"})
    new_content = dict(content)
    new_content["photos"] = photos
    new_content["appearance"] = appearance
    return new_content
