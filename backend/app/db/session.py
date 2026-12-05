"""Runtime SQLAlchemy engine and request-scoped sessions."""

from collections.abc import Generator

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings
from app.db.config import normalize_postgres_url

_engine: Engine | None = None
_session_factory: sessionmaker[Session] | None = None


def configure_database(database_url: str | None = None) -> Engine:
    global _engine, _session_factory
    configured = Settings().database_url
    raw_url = database_url or (configured.get_secret_value() if configured else None)
    if not raw_url:
        raise RuntimeError("DATABASE_URL is required for database access")
    if _engine is not None:
        _engine.dispose()
    _engine = create_engine(
        normalize_postgres_url(raw_url),
        pool_pre_ping=True,
        pool_recycle=300,
        pool_size=5,
        max_overflow=0,
        pool_timeout=10,
        connect_args={"prepare_threshold": None},
    )
    _session_factory = sessionmaker(bind=_engine, expire_on_commit=False)
    return _engine


def get_session() -> Generator[Session, None, None]:
    if _session_factory is None:
        configure_database()
    if _session_factory is None:
        raise RuntimeError("Database session factory is unavailable")
    session = _session_factory()
    try:
        yield session
    finally:
        session.close()


def dispose_database() -> None:
    global _engine, _session_factory
    if _engine is not None:
        _engine.dispose()
    _engine = None
    _session_factory = None
