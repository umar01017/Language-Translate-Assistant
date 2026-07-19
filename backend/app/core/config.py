"""Application configuration settings."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central configuration loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "PolyVoice AI"
    app_env: str = "development"
    debug: bool = True
    secret_key: str = "change-this-to-a-secure-random-string"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7
    remember_me_expire_days: int = 30

    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_db: str = "polyvoice_ai"

    redis_url: str = "redis://localhost:6379/0"
    redis_enabled: bool = False

    groq_api_key: str = ""

    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    rate_limit_per_minute: int = 60
    max_upload_size_mb: int = 50

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def max_upload_size_bytes(self) -> int:
        return self.max_upload_size_mb * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    return Settings()
