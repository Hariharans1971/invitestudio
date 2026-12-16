"""Private file storage (NFR-PRIV-002). Local filesystem in dev; S3-compatible later."""
import os
import re
import secrets
from pathlib import Path

from ..config import get_settings

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB source cap (F-PHOTO)

_MAGIC = {
    b"\xff\xd8\xff": "image/jpeg",
    b"\x89PNG\r\n\x1a\n": "image/png",
}


def sniff_content_type(head: bytes) -> str | None:
    """Detect real image type from magic bytes — never trust client-declared type."""
    for magic, ctype in _MAGIC.items():
        if head.startswith(magic):
            return ctype
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp"
    return None


def _safe_key(ext: str) -> str:
    return f"{secrets.token_hex(16)}.{ext}"


def save_upload(data: bytes, declared_content_type: str) -> tuple[str, str, int, int]:
    """Validate and store an upload. Returns (storage_key, content_type, width, height)."""
    if len(data) > MAX_UPLOAD_BYTES:
        raise ValueError("Image is too large (max 10 MB)")
    real_type = sniff_content_type(data[:16])
    if real_type is None:
        raise ValueError("Unsupported image format — use JPEG, PNG or WebP")

    width = height = 0
    try:
        from PIL import Image
        import io

        with Image.open(io.BytesIO(data)) as img:
            width, height = img.size
            # Re-encode to strip metadata and normalize (NFR-PRIV-002)
            buf = io.BytesIO()
            fmt = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP"}[real_type]
            img.convert("RGB" if real_type == "image/jpeg" else "RGBA").save(buf, format=fmt, quality=88)
            data = buf.getvalue()
    except ImportError:
        pass  # Pillow optional in minimal installs; dimensions stay 0

    settings = get_settings()
    ext = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}[real_type]
    key = _safe_key(ext)
    root = Path(settings.storage_dir) / "media"
    root.mkdir(parents=True, exist_ok=True)
    # Defense in depth: key is generated, never user-controlled
    assert re.fullmatch(r"[a-f0-9]+\.(jpg|png|webp)", key)
    (root / key).write_bytes(data)
    return key, real_type, width, height


def media_path(storage_key: str) -> Path:
    settings = get_settings()
    root = Path(settings.storage_dir) / "media"
    path = (root / storage_key).resolve()
    if not str(path).startswith(str(root.resolve())):
        raise ValueError("Invalid storage key")
    return path


def save_invoice_pdf(storage_key: str, pdf_bytes: bytes) -> str:
    settings = get_settings()
    root = Path(settings.storage_dir) / "invoices"
    root.mkdir(parents=True, exist_ok=True)
    (root / storage_key).write_bytes(pdf_bytes)
    return storage_key


def invoice_path(storage_key: str) -> Path:
    settings = get_settings()
    root = Path(settings.storage_dir) / "invoices"
    path = (root / storage_key).resolve()
    if not str(path).startswith(str(root.resolve())):
        raise ValueError("Invalid storage key")
    return path


def ensure_dirs() -> None:
    os.makedirs(Path(get_settings().storage_dir) / "media", exist_ok=True)
    os.makedirs(Path(get_settings().storage_dir) / "invoices", exist_ok=True)
