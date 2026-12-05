"""Neon/PostgreSQL connection URL validation and normalization."""

from sqlalchemy.engine import URL, make_url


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
