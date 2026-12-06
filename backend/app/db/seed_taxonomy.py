"""Idempotent seed for the small, reviewed FixKarier demonstration taxonomy."""

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.db.config import normalize_postgres_url, select_migration_database_url
from app.db.models import Skill, SkillAlias

CANONICAL_SKILLS = (
    "Python",
    "JavaScript",
    "TypeScript",
    "SQL",
    "PostgreSQL",
    "React",
    "React Native",
    "Microsoft Excel",
    "Power BI",
    "Tableau",
    "FastAPI",
    "Node.js",
)

# These exact aliases are explicitly identified as review candidates in the H4 task.
REVIEWED_ALIASES = (
    ("JS", "JavaScript"),
    ("Postgres", "PostgreSQL"),
    ("React.js", "React"),
    ("MS Excel", "Microsoft Excel"),
    ("Excel", "Microsoft Excel"),
)
# Padanan bahasa Indonesia untuk lowongan berbahasa Indonesia (language="id").
REVIEWED_ALIASES_ID: tuple[tuple[str, str], ...] = ()
ALIAS_PROVENANCE = "reviewed: FixKarier H4 alias list, 2026-12-05"


def seed_development_taxonomy(settings: Settings | None = None) -> tuple[int, int]:
    """Insert missing reviewed records on an explicitly selected development branch only."""
    settings = settings or Settings()
    if settings.database_target != "development":
        raise RuntimeError("Taxonomy seeding requires DATABASE_TARGET=development")

    url = select_migration_database_url(settings)
    engine = create_engine(
        normalize_postgres_url(url),
        pool_pre_ping=True,
        connect_args={"prepare_threshold": None},
    )
    inserted_skills = 0
    inserted_aliases = 0
    try:
        with Session(engine) as db, db.begin():
            existing_skills = db.scalars(select(Skill)).all()
            by_name = {item.canonical_name.casefold(): item for item in existing_skills}
            for name in CANONICAL_SKILLS:
                existing = by_name.get(name.casefold())
                if existing is not None and (existing.language != "en" or not existing.active):
                    raise RuntimeError("A curated skill conflicts with an existing catalog record")
                if existing is None:
                    item = Skill(canonical_name=name, language="en", active=True)
                    db.add(item)
                    by_name[name.casefold()] = item
                    inserted_skills += 1
            db.flush()

            aliases = db.scalars(select(SkillAlias)).all()
            by_alias = {(item.alias.casefold(), item.language): item for item in aliases}
            for alias, canonical, language in [
                *((a, c, "en") for a, c in REVIEWED_ALIASES),
                *((a, c, "id") for a, c in REVIEWED_ALIASES_ID),
            ]:
                target = by_name[canonical.casefold()]
                existing = by_alias.get((alias.casefold(), language))
                if existing is not None:
                    if existing.skill_id != target.id or existing.verification_status != "verified":
                        raise RuntimeError(
                            "A reviewed alias conflicts with an existing catalog record"
                        )
                    continue
                db.add(
                    SkillAlias(
                        skill_id=target.id,
                        alias=alias,
                        language=language,
                        provenance=ALIAS_PROVENANCE,
                        verification_status="verified",
                    )
                )
                inserted_aliases += 1
        return inserted_skills, inserted_aliases
    finally:
        engine.dispose()


if __name__ == "__main__":
    skills, aliases = seed_development_taxonomy()
    print(f"Seed development selesai: {skills} skill dan {aliases} alias baru.")
