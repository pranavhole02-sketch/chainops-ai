from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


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
    cors_origins: list[str] = ["http://localhost:3000"]
    openai_api_key: str | None = None
    openai_model: str = "gpt-4.1-mini"
    crypto_billing_ethereum_address: str | None = None
    crypto_billing_polygon_address: str | None = None
    crypto_billing_base_address: str | None = None
    alchemy_api_key: str | None = None
    infura_api_key: str | None = None
    quicknode_url: str | None = None
    s3_bucket_name: str | None = None
    aws_region: str = "us-east-1"
    support_email: str = "support@chainops.ai"
    rate_limit_per_minute: int = 120

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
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
