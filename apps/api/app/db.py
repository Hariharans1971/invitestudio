"""Database session management (SQLAlchemy 2.0). PostgreSQL in production, SQLite in dev."""
from collections.abc import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import get_settings

_settings = get_settings()

connect_args = {"check_same_thread": False} if _settings.database_url.startswith("sqlite") else {}
engine = create_engine(_settings.database_url, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Stable key for the Postgres session-level advisory lock that serializes
# schema creation across concurrent serverless cold starts (Vercel). Any
# constant works; it only needs to be unique to this application.
_SCHEMA_LOCK_KEY = 7275951


def init_db() -> None:
    from . import models  # noqa: F401

    if engine.dialect.name == "postgresql":
        # Serverless: several instances boot at once. Without a lock,
        # concurrent create_all() calls race on catalog rows and fail with
        # UniqueViolation (pg_type_typname_nsp_index). The advisory lock is
        # session-scoped, so it serializes DDL and releases on disconnect.
        with engine.connect() as conn:
            conn.execute(text("SELECT pg_advisory_lock(:k)"), {"k": _SCHEMA_LOCK_KEY})
            try:
                Base.metadata.create_all(bind=conn)
                conn.commit()
            finally:
                conn.execute(text("SELECT pg_advisory_unlock(:k)"), {"k": _SCHEMA_LOCK_KEY})
                conn.commit()
    else:
        Base.metadata.create_all(bind=engine)
