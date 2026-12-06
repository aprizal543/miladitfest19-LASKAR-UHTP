import pytest

from app.core.config import Settings
from app.db.seed_taxonomy import (
    CANONICAL_SKILLS,
    REVIEWED_ALIASES,
    REVIEWED_ALIASES_ID,
    seed_development_taxonomy,
)


def test_demo_taxonomy_seed_is_small_and_alias_targets_are_canonical():
    assert len(CANONICAL_SKILLS) == len({name.casefold() for name in CANONICAL_SKILLS})
    assert len(REVIEWED_ALIASES) == 8
    assert all(target in CANONICAL_SKILLS for _alias, target in REVIEWED_ALIASES)
    assert len({alias.casefold() for alias, _target in REVIEWED_ALIASES}) == len(REVIEWED_ALIASES)
    assert all(target in CANONICAL_SKILLS for _alias, target in REVIEWED_ALIASES_ID)


def test_taxonomy_seed_refuses_every_target_except_development():
    settings = Settings(_env_file=None).model_copy(update={"database_target": "testing"})
    with pytest.raises(RuntimeError, match="DATABASE_TARGET=development"):
        seed_development_taxonomy(settings)
