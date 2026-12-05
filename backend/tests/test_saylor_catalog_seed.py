import pytest

from app.core.config import Settings
from app.db.seed_saylor_catalog import COURSES, seed_development_courses


def test_saylor_course_seed_contains_only_reviewed_skill_mappings():
    assert len(COURSES) == 4
    assert {course["provider_course_key"] for course in COURSES} == {
        "CS105",
        "PRDV401",
        "CS403",
        "PRDV004",
    }
    assert all(course["permission_status"] == "permitted" for course in COURSES)
    assert all(course["availability_status"] == "available" for course in COURSES)
    assert all(course["skill_names"] for course in COURSES)
    assert all(course["syllabus_url"].startswith("https://learn.saylor.org/") for course in COURSES)
    assert all(course["mapping_source"].startswith("reviewed:") for course in COURSES)


def test_saylor_course_seed_refuses_testing_and_production_targets():
    for target in ("testing", "production", None):
        settings = Settings(_env_file=None).model_copy(update={"database_target": target})
        with pytest.raises(RuntimeError, match="development"):
            seed_development_courses(settings)
