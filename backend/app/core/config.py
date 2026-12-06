from typing import Literal
from urllib.parse import urlsplit

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="FIXKARIER_", extra="forbid", env_file=".env")

    frontend_origin: str = "http://localhost:5173"
    database_url: SecretStr | None = Field(default=None, validation_alias="DATABASE_URL")
    database_url_direct: SecretStr | None = Field(
        default=None, validation_alias="DATABASE_URL_DIRECT"
    )
    test_database_url: SecretStr | None = Field(default=None, validation_alias="TEST_DATABASE_URL")
    database_target: Literal["development", "testing"] | None = Field(
        default=None, validation_alias="DATABASE_TARGET"
    )
    gemini_api_key: SecretStr | None = Field(default=None, validation_alias="GEMINI_API_KEY")
    better_auth_jwks_url: str | None = Field(default=None, validation_alias="BETTER_AUTH_JWKS_URL")
    better_auth_jwt_issuer: str | None = Field(
        default=None, validation_alias="BETTER_AUTH_JWT_ISSUER"
    )
    better_auth_jwt_audience: str | None = Field(
        default=None, validation_alias="BETTER_AUTH_JWT_AUDIENCE"
    )
    auth_session_verify_url: str | None = Field(
        default=None, validation_alias="AUTH_SESSION_VERIFY_URL"
    )
    internal_service_secret: SecretStr | None = Field(
        default=None, validation_alias="INTERNAL_SERVICE_SECRET"
    )
    # Mode uji lokal: Gemini live hanya untuk fixture sintetis (lihat app/ai/synthetic.py).
    local_synthetic_ai: bool = False
    # Gerbang AI dibuka untuk semua CV/lowongan (keputusan Khairul, 6 Des). Data terkirim ke Gemini.
    ai_live: bool = False
    # Masa uji tim (keputusan Khairul, 6 Des): semua rate limit dan batas kapasitas dimatikan.
    disable_limits: bool = False

    @field_validator("frontend_origin")
    @classmethod
    def validate_origin(cls, value: str) -> str:
        parsed = urlsplit(value)
        if (
            parsed.scheme not in {"http", "https"}
            or not parsed.netloc
            or parsed.path
            or parsed.query
            or parsed.fragment
            or parsed.username
            or parsed.password
        ):
            raise ValueError("frontend_origin must be an exact HTTP(S) origin")
        return value
