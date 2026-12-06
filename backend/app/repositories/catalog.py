"""Read-only access to the reviewed career taxonomy and eligible course catalog."""

from datetime import UTC, datetime
from urllib.parse import urlsplit

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.db.config import normalize_postgres_url, select_migration_database_url
from app.db.models import Course, CourseProvider, CourseSkill, Skill, SkillAlias


def _skill_key(value: str) -> str:
    return " ".join(value.strip().casefold().split()).replace("Â®", "").replace("â„¢", "")


def _open_nonproduction(settings: Settings):
    if settings.database_target not in {"development", "testing"}:
        raise RuntimeError("Career catalog is restricted to an explicit nonproduction target")
    url = select_migration_database_url(settings)
    engine = create_engine(
        normalize_postgres_url(url),
        pool_pre_ping=True,
        connect_args={"prepare_threshold": None},
    )
    return engine


def load_skill_taxonomy(
    settings: Settings | None = None,
) -> tuple[list[str], dict[str, tuple[str, str]]]:
    settings = settings or Settings()
    engine = _open_nonproduction(settings)
    try:
        with Session(engine) as db:
            skills = db.scalars(select(Skill).where(Skill.active.is_(True))).all()
            aliases = db.scalars(
                select(SkillAlias).where(
                    SkillAlias.verification_status == "verified",
                    SkillAlias.language.in_(("en", "id")),
                )
            ).all()
            names = [item.canonical_name for item in skills]
            by_id = {item.id: item.canonical_name for item in skills}
            verified = {
                _skill_key(item.alias): (by_id[item.skill_id], item.provenance or "reviewed")
                for item in aliases
                if item.skill_id in by_id
            }
            return names, verified
    finally:
        engine.dispose()


def load_verified_courses(
    settings: Settings | None = None,
) -> tuple[list[dict], bool]:
    """Return currently eligible records and whether a usable catalog exists."""
    settings = settings or Settings()
    engine = _open_nonproduction(settings)
    now = datetime.now(UTC)
    try:
        statement = (
            select(Course, CourseProvider, Skill, CourseSkill)
            .join(CourseProvider, Course.provider_id == CourseProvider.id)
            .join(CourseSkill, CourseSkill.course_id == Course.id)
            .join(Skill, Skill.id == CourseSkill.skill_id)
            .where(
                Course.active.is_(True),
                Course.permission_status == "permitted",
                Course.permission_basis.is_not(None),
                Course.availability_status == "available",
                Course.metadata_verified_at.is_not(None),
                Course.next_check_at.is_not(None),
                Course.next_check_at > now,
                CourseProvider.active.is_(True),
                CourseProvider.usage_permission_status == "permitted",
                CourseProvider.permission_basis.is_not(None),
                CourseProvider.verified_at.is_not(None),
                CourseProvider.next_review_at.is_not(None),
                CourseProvider.next_review_at > now,
                Skill.active.is_(True),
                CourseSkill.mapping_source.is_not(None),
            )
            .order_by(Course.id, Skill.id)
        )
        with Session(engine) as db:
            rows = db.execute(statement).all()
        grouped: dict[str, dict] = {}
        for course, provider, skill, link in rows:
            parsed_url = urlsplit(course.official_url or "")
            record = grouped.setdefault(
                str(course.id),
                {
                    "course_id": str(course.id),
                    "title": course.title,
                    "provider": provider.name,
                    "official_url": course.official_url,
                    "skill_tags": [],
                    "skill_weights": {},
                    "difficulty": course.difficulty,
                    "language": course.language,
                    "access_price_amount": (
                        float(course.access_price_amount)
                        if course.access_price_amount is not None
                        else None
                    ),
                    "currency": course.currency,
                    "access_price_type": course.access_price_type,
                    "duration_minutes": course.duration_minutes,
                    "prerequisites": course.prerequisites or [],
                    "metadata_verified_at": course.metadata_verified_at,
                    "next_check_at": course.next_check_at,
                    "eligible": bool(
                        course.title
                        and provider.name
                        and course.official_url
                        and course.permission_basis
                        and provider.permission_basis
                        and parsed_url.scheme == "https"
                        and parsed_url.netloc
                        and urlsplit(provider.official_url or "").scheme == "https"
                        and urlsplit(provider.official_url or "").netloc
                    ),
                },
            )
            record["skill_tags"].append(skill.canonical_name)
            record["skill_weights"][skill.canonical_name.casefold()] = (
                float(link.relevance_weight) if link.relevance_weight is not None else 1.0
            )
        courses = list(grouped.values())
        return courses, any(item["eligible"] and item["skill_tags"] for item in courses)
    finally:
        engine.dispose()
