"""Environment-based configuration. No hardcoded credentials (engineering constitution)."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Process env wins; then the ignored local file apps/api/.env.local (never committed).
    model_config = SettingsConfigDict(env_prefix="INVITESTUDIO_", env_file=".env.local", env_file_encoding="utf-8")


    database_url: str = "sqlite:///./dev.db"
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

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
