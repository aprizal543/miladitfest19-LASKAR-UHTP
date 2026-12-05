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
