import pytest

from app.core.config import Settings
from app.db.seed_open_catalog import load_catalog, seed_open_catalog
from app.db.seed_taxonomy import CANONICAL_SKILLS


def test_open_catalog_has_permission_evidence_and_known_skills():
    catalog = load_catalog()
    providers = {item["name"] for item in catalog["providers"]}
    assert all(item["permission_basis"] for item in catalog["providers"])
    assert all(item["terms_url"].startswith("https://") for item in catalog["providers"])
    keys = [(item["provider"], item["provider_course_key"]) for item in catalog["courses"]]
    assert len(keys) == len(set(keys))
    for course in catalog["courses"]:
        assert course["provider"] in providers
        assert course["official_url"].startswith("https://")
        assert course["source_url"].startswith("https://")
        assert course["skills"] and set(course["skills"]) <= set(CANONICAL_SKILLS)
        assert course["skill_evidence"]
        assert course.get("difficulty") in (None, "beginner", "intermediate", "advanced")


def test_open_catalog_seed_refuses_every_target_except_development():
    for target in ("testing", "production", None):
        settings = Settings(_env_file=None).model_copy(update={"database_target": target})
        with pytest.raises(RuntimeError, match="development"):
            seed_open_catalog(settings)
