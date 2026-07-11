from functools import lru_cache
from typing import Annotated, Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "ChainOps AI"
    environment: Literal["development", "staging", "production", "test"] = "development"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./chainops-local.sqlite3"
    redis_url: str = "redis://localhost:6379/0"
    jwt_secret_key: str = Field(default="local-dev-change-me", min_length=16)
    jwt_algorithm: str = "HS256"
    auth_cookie_name: str = "chainops_session"
    access_token_minutes: int = 15
    refresh_token_days: int = 30
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:3000"]
    groq_api_key: str | None = None
    groq_model: str = "openai/gpt-oss-20b"
    groq_api_base_url: str = "https://api.groq.com/openai/v1"
    crypto_billing_ethereum_address: str | None = None
    crypto_billing_polygon_address: str | None = None
    crypto_billing_base_address: str | None = None
    alchemy_api_key: str | None = None
    quicknode_url: str | None = None
    cloudflare_r2_bucket_name: str | None = None
    cloudflare_r2_endpoint_url: str | None = None
    cloudflare_r2_access_key_id: str | None = None
    cloudflare_r2_secret_access_key: str | None = None
    cloudflare_r2_public_base_url: str | None = None
    support_email: str = "support@chainops.ai"
    rate_limit_per_minute: int = 120

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @field_validator("database_url", mode="before")
    @classmethod
    def use_psycopg_driver_for_postgres(cls, value: str) -> str:
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        return value

    @property
    def cors_origin_regex(self) -> str | None:
        if self.environment in {"development", "test"}:
            return r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
        return None

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
