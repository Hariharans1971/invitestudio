"""InviteStudio API — modular monolith entrypoint."""
import os
import sys

# Vercel serverless: prefer vendored Linux dependencies (apps/api/vendor, built
# for manylinux by the deploy workflow) because the platform builder does not
# install requirements in this monorepo. No-op everywhere else — local dev and
# tests keep using the uv-managed environment untouched.
if sys.platform.startswith("linux") and not os.environ.get("RENDER"):
    _VENDOR_DIR = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "vendor"
    )
    if os.path.isdir(_VENDOR_DIR):
        sys.path.insert(0, _VENDOR_DIR)

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .db import init_db
from .routers import admin, assist, auth, commerce, dashboard, guest, invoices, media, templates
from .routers import invitations as invitations_router
from .services.storage import ensure_dirs


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_dirs()
    init_db()
    yield


app = FastAPI(title="InviteStudio API", version="0.1.0", lifespan=lifespan)

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_headers_middleware(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return response

app.include_router(auth.router)
app.include_router(templates.router)
app.include_router(invitations_router.router)
app.include_router(media.router)
app.include_router(commerce.router)
app.include_router(guest.router)
app.include_router(dashboard.router)
app.include_router(invoices.router)
app.include_router(admin.router)
app.include_router(assist.router)


@app.get("/")
def root():
    return {"ok": True, "service": "invitestudio-api", "health": "/api/health"}


@app.get("/api/health")
def health():
    return {"ok": True, "service": "invitestudio-api"}
