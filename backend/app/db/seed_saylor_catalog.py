"""Idempotent development seed for a small Saylor course catalog."""

from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.db.config import normalize_postgres_url, select_migration_database_url
from app.db.models import Course, CourseProvider, CourseSkill, Skill

PROVIDER_NAME = "Saylor University"
PROVIDER_URL = "https://www.saylor.org/"
TERMS_URL = "https://www.saylor.org/LicensingInformation"
LICENSE_BASIS = (
    "Metadata minimal (judul, URL resmi, bahasa, durasi, akses gratis) dan cakupan skill "
    "ditinjau dari silabus resmi. Saylor menyatakan konten authored-nya berlisensi CC BY 3.0; "
    "atribusi ditampilkan melalui nama provider dan tautan resmi. Materi pihak ketiga tidak "
    "disalin. Lisensi: https://creativecommons.org/licenses/by/3.0/"
)
PROVIDER_BASIS = (
    "Metadata kursus Saylor yang authored oleh provider digunakan dengan atribusi sesuai "
    "Creative Commons Attribution 3.0 Unported; materi kursus dan konten pihak ketiga tidak "
    "disalin. Ketentuan: https://www.saylor.org/LicensingInformation"
)
MAPPING_PREFIX = "reviewed: official Saylor course syllabus; "

COURSES = (
    {
        "provider_course_key": "CS105",
        "title": "Introduction to Python",
        "official_url": "https://learn.saylor.org/course/cs105",
        "skill_names": ("Python",),
        "mapping_source": MAPPING_PREFIX + "CS105 learning outcomes",
        "duration_minutes": 41 * 60,
        "permission_status": "permitted",
        "availability_status": "available",
        "difficulty": "beginner",
        "prerequisites": [],
        "syllabus_url": "https://learn.saylor.org/mod/page/view.php?id=94217",
    },
    {
        "provider_course_key": "PRDV401",
        "title": "Introduction to JavaScript I",
        "official_url": "https://learn.saylor.org/course/prdv401",
        "skill_names": ("JavaScript",),
        "mapping_source": MAPPING_PREFIX + "PRDV401 learning outcomes",
        "duration_minutes": 17 * 60,
        "permission_status": "permitted",
        "availability_status": "available",
        "difficulty": None,
        "prerequisites": ["HTML", "CSS"],
        "syllabus_url": "https://learn.saylor.org/mod/page/view.php?id=36837",
    },
    {
        "provider_course_key": "CS403",
        "title": "Introduction to Modern Database Systems",
        "official_url": "https://learn.saylor.org/course/cs403",
        "skill_names": ("SQL",),
        "mapping_source": MAPPING_PREFIX + "CS403 unit 7–9 learning outcomes",
        "duration_minutes": 29 * 60,
        "permission_status": "permitted",
        "availability_status": "available",
        "difficulty": None,
        "prerequisites": [],
        "syllabus_url": "https://learn.saylor.org/mod/page/view.php?id=81486",
    },
    {
        "provider_course_key": "PRDV004",
        "title": "Spreadsheets",
        "official_url": "https://learn.saylor.org/course/prdv004",
        "skill_names": ("Microsoft Excel",),
        "mapping_source": MAPPING_PREFIX + "PRDV004 Microsoft Excel learning outcomes",
        "duration_minutes": 5 * 60,
        "permission_status": "permitted",
        "availability_status": "available",
        "difficulty": "beginner",
        "prerequisites": [],
        "syllabus_url": "https://learn.saylor.org/mod/page/view.php?id=90764",
    },
)


def seed_development_courses(settings: Settings | None = None) -> int:
    """Seed permitted, reviewed course metadata on development only."""
    settings = settings or Settings()
    if settings.database_target != "development":
        raise RuntimeError("Saylor catalog seeding requires DATABASE_TARGET=development")

    from sqlalchemy import create_engine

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
            provider = db.scalar(select(CourseProvider).where(CourseProvider.name == PROVIDER_NAME))
            if provider is None:
                provider = CourseProvider(
                    name=PROVIDER_NAME,
                    official_url=PROVIDER_URL,
                    terms_url=TERMS_URL,
                    usage_permission_status="permitted",
                    permission_basis=PROVIDER_BASIS,
                    verified_at=now,
                    next_review_at=review_at,
                    active=True,
                )
                db.add(provider)
                db.flush()
            elif (
                provider.official_url != PROVIDER_URL
                or provider.usage_permission_status != "permitted"
                or not provider.permission_basis
            ):
                raise RuntimeError("Saylor provider permission conflicts with reviewed catalog")

            skills = db.scalars(select(Skill).where(Skill.active.is_(True))).all()
            skill_by_name = {item.canonical_name.casefold(): item for item in skills}
            for definition in COURSES:
                related_skills = []
                for name in definition["skill_names"]:
                    skill = skill_by_name.get(name.casefold())
                    if skill is None:
                        raise RuntimeError(f"Required reviewed skill is missing: {name}")
                    related_skills.append(skill)

                course = db.scalar(
                    select(Course).where(
                        Course.provider_id == provider.id,
                        Course.provider_course_key == definition["provider_course_key"],
                    )
                )
                if course is None:
                    course = Course(
                        provider_id=provider.id,
                        provider_course_key=definition["provider_course_key"],
                        title=definition["title"],
                        official_url=definition["official_url"],
                        difficulty=definition["difficulty"],
                        language="en",
                        access_price_amount=0,
                        currency="USD",
                        access_price_type="free_access",
                        duration_minutes=definition["duration_minutes"],
                        prerequisites=definition["prerequisites"],
                        permission_status="permitted",
                        permission_basis=(
                            LICENSE_BASIS + " Sumber data: " + definition["syllabus_url"]
                        ),
                        availability_status="available",
                        metadata_verified_at=now,
                        last_checked_at=now,
                        next_check_at=review_at,
                        active=True,
                    )
                    db.add(course)
                    db.flush()
                    inserted += 1
                elif (
                    course.official_url != definition["official_url"]
                    or course.title != definition["title"]
                    or course.permission_status != "permitted"
                    or course.availability_status != "available"
                    or not course.permission_basis
                ):
                    raise RuntimeError("Existing course conflicts with reviewed Saylor metadata")

                existing_links = db.scalars(
                    select(CourseSkill).where(CourseSkill.course_id == course.id)
                ).all()
                linked_ids = {item.skill_id for item in existing_links}
                for skill in related_skills:
                    if skill.id not in linked_ids:
                        db.add(
                            CourseSkill(
                                course_id=course.id,
                                skill_id=skill.id,
                                relevance_weight=None,
                                mapping_source=definition["mapping_source"],
                            )
                        )
        return inserted
    finally:
        engine.dispose()


if __name__ == "__main__":
    print(f"Kursus Saylor baru: {seed_development_courses()}")
