"""Media upload + serving (FR-EDIT-004, NFR-PRIV-002).

Uploads: authenticated hosts only; magic-byte validated; re-encoded; private storage.
Serving: unguessable 32-hex keys act as capabilities; guest photos of published
invitations are publicly readable (required for WhatsApp/OG rendering).
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Invitation, MediaObject, User
from ..security import require_user
from ..services.storage import save_upload

router = APIRouter(prefix="/api/media", tags=["media"])

MAX_PHOTOS_PER_INVITATION = 3


@router.post("/upload")
async def upload(file: UploadFile, invitation_id: str, user: User = Depends(require_user), db: Session = Depends(get_db)):
    inv = db.query(Invitation).filter(Invitation.id == invitation_id, Invitation.owner_id == user.id).first()
    if inv is None:
        raise HTTPException(status_code=404, detail="Invitation not found")
    existing = db.query(MediaObject).filter(MediaObject.invitation_id == invitation_id).count()
    if existing >= MAX_PHOTOS_PER_INVITATION:
        raise HTTPException(status_code=422, detail=f"A maximum of {MAX_PHOTOS_PER_INVITATION} photographs is allowed")

    data = await file.read()
    try:
        key, content_type, width, height = save_upload(data, file.content_type or "")
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    media = MediaObject(
        owner_id=user.id,
        invitation_id=invitation_id,
        storage_key=key,
        content_type=content_type,
        width_px=width,
        height_px=height,
        size_bytes=len(data),
    )
    db.add(media)
    db.commit()
    db.refresh(media)
    return {"media": {"id": media.id, "storageKey": key, "contentType": content_type,
                      "widthPx": width, "heightPx": height, "sizeBytes": media.size_bytes,
                      "url": f"/api/media/{key}"}}


@router.get("/{storage_key}")
def serve(storage_key: str, db: Session = Depends(get_db)):
    media = db.query(MediaObject).filter(MediaObject.storage_key == storage_key).first()
    if media is None:
        raise HTTPException(status_code=404, detail="Media not found")
    from ..services.storage import media_path

    path = media_path(storage_key)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Media file missing")
    return Response(content=path.read_bytes(), media_type=media.content_type,
                    headers={"Cache-Control": "public, max-age=86400"})
