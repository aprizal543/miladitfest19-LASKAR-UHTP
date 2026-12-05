"""Neon/PostgreSQL connection URL validation and normalization."""

import re

from sqlalchemy.engine import URL, make_url

from app.core.config import Settings


def normalize_postgres_url(value: str) -> URL:
    try:
        url = make_url(value)
    except Exception as exc:
        raise ValueError("Database URL is invalid") from exc

    if url.drivername in {"postgres", "postgresql"}:
        url = url.set(drivername="postgresql+psycopg")
    elif url.drivername != "postgresql+psycopg":
        raise ValueError("Only PostgreSQL with the psycopg driver is supported")

    if not url.host or not url.database:
        raise ValueError("Database URL must include a host and database")
    if url.query.get("sslmode") not in {"require", "verify-ca", "verify-full"}:
        raise ValueError("Database URL must require TLS with sslmode=require or stronger")
    return url


def select_migration_database_url(settings: Settings) -> str:
    """Choose a TLS Neon direct URL after checking the explicit nonproduction target."""
    target = settings.database_target
    pooled = settings.database_url
    development = settings.database_url_direct
    testing = settings.test_database_url
    if target not in {"development", "testing"}:
        raise RuntimeError("DATABASE_TARGET must explicitly be development or testing")
    if not pooled or not development or not testing:
        raise RuntimeError("All nonproduction database URLs are required for migration")

    pooled_url = normalize_postgres_url(pooled.get_secret_value())
    development_url = normalize_postgres_url(development.get_secret_value())
    testing_url = normalize_postgres_url(testing.get_secret_value())
    urls = (pooled_url, development_url, testing_url)
    if not all(url.host and url.host.endswith(".neon.tech") for url in urls):
        raise RuntimeError("Migration URLs must target verified Neon endpoints")

    pooled_host = re.sub(r"-pooler(?=\.)", "", pooled_url.host, count=1)
    if (
        pooled_host == pooled_url.host
        or pooled_host != development_url.host
        or pooled_url.database != development_url.database
        or testing_url.host == development_url.host
        or re.search(r"-pooler(?=\.)", testing_url.host)
        or testing_url.database != development_url.database
    ):
        raise RuntimeError("Nonproduction database URLs do not identify distinct expected branches")

    selected = development if target == "development" else testing
    return selected.get_secret_value()
