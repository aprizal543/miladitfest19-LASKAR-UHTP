"""Idempotent development seed for free, openly licensed courses (data: open_catalog.json).

Setiap kursus di JSON dibaca dari halaman resmi penyedia; nilai yang tidak tertulis di sana
dibiarkan null. Dasar izin penyedia dan URL sumber ikut disimpan sebagai bukti.
"""

import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.db.config import normalize_postgres_url, select_migration_database_url
from app.db.models import Course, CourseProvider, CourseSkill, Skill

DATA = Path(__file__).with_name("open_catalog.json")


def load_catalog() -> dict:
    return json.loads(DATA.read_text(encoding="utf-8"))


def seed_open_catalog(settings: Settings | None = None) -> int:
    settings = settings or Settings()
    if settings.database_target != "development":
        raise RuntimeError("Open catalog seeding requires DATABASE_TARGET=development")
    catalog = load_catalog()
    engine = create_engine(
        normalize_postgres_url(select_migration_database_url(settings)),
        pool_pre_ping=True,
        connect_args={"prepare_threshold": None},
    )
    now = datetime.now(UTC)
    review_at = now + timedelta(days=30)
    inserted = 0
    try:
        with Session(engine) as db, db.begin():
            skills = db.scalars(select(Skill).where(Skill.active.is_(True))).all()
            skill_by_name = {item.canonical_name.casefold(): item for item in skills}
            providers: dict[str, tuple[CourseProvider, str]] = {}
            for item in catalog["providers"]:
                provider = db.scalar(
                    select(CourseProvider).where(CourseProvider.name == item["name"])
                )
                if provider is None:
                    provider = CourseProvider(
                        name=item["name"],
                        official_url=item["official_url"],
                        terms_url=item["terms_url"],
                        usage_permission_status="permitted",
                        permission_basis=item["permission_basis"],
                        verified_at=now,
                        next_review_at=review_at,
                        active=True,
                    )
                    db.add(provider)
                    db.flush()
                elif provider.usage_permission_status != "permitted":
                    raise RuntimeError(f"Provider permission conflicts: {item['name']}")
                providers[item["name"]] = (provider, item["permission_basis"])

            for item in catalog["courses"]:
                provider, basis = providers[item["provider"]]
                related = []
                for name in item["skills"]:
                    skill = skill_by_name.get(name.casefold())
                    if skill is None:
                        raise RuntimeError(f"Required reviewed skill is missing: {name}")
                    related.append(skill)
                course = db.scalar(
                    select(Course).where(
                        Course.provider_id == provider.id,
                        Course.provider_course_key == item["provider_course_key"],
                    )
                )
                if course is None:
                    course = Course(
                        provider_id=provider.id,
                        provider_course_key=item["provider_course_key"],
                        title=item["title"],
                        official_url=item["official_url"],
                        difficulty=item.get("difficulty"),
                        language=item.get("language"),
                        access_price_amount=0,
                        currency="USD",
                        access_price_type="free_access",
                        duration_minutes=item.get("duration_minutes"),
                        prerequisites=[],
                        permission_status="permitted",
                        permission_basis=basis + " Sumber data: " + item["source_url"],
                        availability_status="available",
                        metadata_verified_at=now,
                        last_checked_at=now,
                        next_check_at=review_at,
                        active=True,
                    )
                    db.add(course)
                    db.flush()
                    inserted += 1
                linked = set(
                    db.scalars(
                        select(CourseSkill.skill_id).where(CourseSkill.course_id == course.id)
                    ).all()
                )
                for skill in related:
                    if skill.id not in linked:
                        db.add(
                            CourseSkill(
                                course_id=course.id,
                                skill_id=skill.id,
                                relevance_weight=None,
                                mapping_source=(
                                    "riset web 2026-12-06 (perlu tinjauan manual): "
                                    + item["skill_evidence"][:200]
                                ),
                            )
                        )
        return inserted
    finally:
        engine.dispose()


if __name__ == "__main__":
    print(f"Kursus terbuka baru: {seed_open_catalog()}")
