"""Alembic environment: direct PostgreSQL connection, career schema only."""

import os
from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine, text

from app.db.config import normalize_postgres_url
from app.db.models import Base

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    context.configure(
        url="postgresql+psycopg://invalid.invalid/unused?sslmode=require",
        target_metadata=target_metadata,
        literal_binds=True,
        include_schemas=True,
        version_table_schema="career",
        compare_type=True,
    )
    with context.begin_transaction():
        context.execute("CREATE SCHEMA IF NOT EXISTS career")
        context.run_migrations()


def run_migrations_online() -> None:
    target = os.getenv("DATABASE_TARGET")
    if target not in {"development", "testing"}:
        raise RuntimeError("DATABASE_TARGET must explicitly be development or testing")
    direct_url = os.getenv("DATABASE_URL_DIRECT")
    if not direct_url:
        raise RuntimeError("DATABASE_URL_DIRECT is required for Alembic migrations")

    engine = create_engine(
        normalize_postgres_url(direct_url),
        pool_pre_ping=True,
        pool_size=1,
        max_overflow=0,
        connect_args={"prepare_threshold": None},
    )
    try:
        with engine.begin() as connection:
            connection.execute(text("CREATE SCHEMA IF NOT EXISTS career"))
            context.configure(
                connection=connection,
                target_metadata=target_metadata,
                include_schemas=True,
                version_table_schema="career",
                compare_type=True,
                include_object=lambda obj, name, type_, reflected, compare_to: (
                    getattr(obj, "schema", None) in {None, "career"}
                ),
            )
            with context.begin_transaction():
                context.run_migrations()
    finally:
        engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
