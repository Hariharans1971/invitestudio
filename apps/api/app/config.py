"""Environment-based configuration. No hardcoded credentials (engineering constitution)."""
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Process env wins; then the ignored local file apps/api/.env.local (never committed).
    model_config = SettingsConfigDict(env_prefix="INVITESTUDIO_", env_file=".env.local", env_file_encoding="utf-8")


    database_url: str = "sqlite:///./dev.db"

    @field_validator("database_url", mode="before")
    @classmethod
    def _normalize_postgres_url(cls, value: str) -> str:
        # Render / Supabase / Heroku style URLs may use postgres:// or postgresql://
        # without the psycopg3 driver suffix required by SQLAlchemy + psycopg>=3.2.
        if isinstance(value, str):
            if value.startswith("postgres://"):
                return "postgresql+psycopg://" + value[len("postgres://"):]
            if value.startswith("postgresql://"):
                return "postgresql+psycopg://" + value[len("postgresql://"):]
        return value
    secret: str = "change-me-local-dev-only"
    cors_origins: str = "http://localhost:3000,http://localhost:3001"

    # Password policy
    password_min_length: int = 8
    password_max_length: int = 128

    payment_provider: str = "mock"  # mock | razorpay
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""

    price_paise: int = 9900
    currency: str = "INR"

    storage_backend: str = "local"  # local | s3
    storage_dir: str = "./storage"

    session_max_age_seconds: int = 60 * 60 * 24 * 30
    otp_ttl_seconds: int = 600
    cookie_secure: bool | None = None  # None = auto-detect from HTTPS / X-Forwarded-Proto

    # Transactional email / password recovery
    otp_provider: str = "mock"  # mock | resend | smtp | mailpit
    resend_api_key: str = ""
    smtp_host: str = "localhost"
    smtp_port: int = 1025
    smtp_use_tls: bool = False
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "InviteStudio <no-reply@invitestudio.invalid>"

    auth_rate_limit_per_minute: int = 60

    # Configurable AI Cultural Assistant (OpenRouter-compatible, server-side only)
    openrouter_api_key: str = ""
    openrouter_model: str = "google/gemini-2.0-flash-001"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
