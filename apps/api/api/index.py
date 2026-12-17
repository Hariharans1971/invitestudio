"""Vercel serverless entrypoint for the InviteStudio FastAPI app.

Vercel's Python runtime discovers ASGI apps in the project-level ``api/``
directory. This module only re-exports ``app`` from ``app.main`` so the
modular monolith stays untouched (single source of truth for local dev).
"""
import os
import sys

# Ensure the apps/api project root is importable regardless of the runtime's
# working directory (local `uvicorn app.main:app` vs Vercel's function runner).
_PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from app.main import app  # noqa: E402