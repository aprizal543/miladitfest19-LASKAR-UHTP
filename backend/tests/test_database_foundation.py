import pytest
from sqlalchemy import CheckConstraint

from app.db.config import normalize_postgres_url
from app.db.models import Base


def test_catalog_metadata_contains_only_approved_career_tables():
    assert set(Base.metadata.tables) == {
        "career.course_providers",
        "career.courses",
        "career.skills",
        "career.skill_aliases",
        "career.course_skills",
    }


def test_catalog_constraints_preserve_provenance_and_integrity():
    courses = Base.metadata.tables["career.courses"]
    providers = Base.metadata.tables["career.course_providers"]
    aliases = Base.metadata.tables["career.skill_aliases"]

    assert {fk.target_fullname for fk in courses.foreign_keys} == {"career.course_providers.id"}
    assert any(
        isinstance(check, CheckConstraint) and "permission_status" in str(check.sqltext)
        for check in courses.constraints
    )
    assert any("verified_at" in column.name for column in providers.columns)
    assert any("verification_status" in column.name for column in aliases.columns)


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        (
            "postgresql://user:password@ep-example-pooler.neon.tech/neondb?sslmode=require",
            "postgresql+psycopg",
        ),
        (
            "postgresql+psycopg://user:password@ep-example.neon.tech/neondb?sslmode=verify-full",
            "postgresql+psycopg",
        ),
    ],
)
def test_database_url_uses_psycopg_and_tls(value, expected):
    normalized = normalize_postgres_url(value)
    assert normalized.drivername == expected
    assert normalized.query["sslmode"] in {"require", "verify-full"}


@pytest.mark.parametrize(
    "value",
    [
        "postgresql://user:password@localhost/neondb",
        "sqlite:///not-postgres.db",
        "postgresql://user:password@localhost/neondb?sslmode=disable",
    ],
)
def test_database_url_rejects_unsupported_or_non_tls_targets(value):
    with pytest.raises(ValueError):
        normalize_postgres_url(value)


def test_database_url_settings_mask_secrets(monkeypatch):
    from app.core.config import Settings

    monkeypatch.setenv(
        "DATABASE_URL",
        "postgresql://synthetic-user:synthetic-password@ep-test.neon.tech/neondb?sslmode=require",
    )
    settings = Settings(_env_file=None)
    assert settings.database_url.get_secret_value().startswith("postgresql://")
    assert "synthetic-password" not in repr(settings)
