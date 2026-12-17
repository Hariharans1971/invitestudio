"""Simple in-memory sliding-window rate limiter for auth and sensitive endpoints."""
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

_lock = threading.Lock()
_hits: dict[str, deque[float]] = defaultdict(deque)


def client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip() or "unknown"
    return request.client.host if request.client else "unknown"


def enforce_rate_limit(request: Request, bucket: str, limit: int, window_seconds: int = 60) -> None:
    """Enforce at most `limit` requests per `window_seconds` per (bucket, ip)."""
    if limit <= 0:
        return
    now = time.monotonic()
    cutoff = now - window_seconds
    key = f"{bucket}:{client_ip(request)}"
    with _lock:
        q = _hits[key]
        while q and q[0] < cutoff:
            q.popleft()
        if len(q) >= limit:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a moment and try again.",
            )
        q.append(now)


def reset_rate_limits() -> None:
    with _lock:
        _hits.clear()
