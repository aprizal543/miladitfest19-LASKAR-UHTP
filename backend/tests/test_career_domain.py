from datetime import UTC, datetime, timedelta

import pytest

from app.domain.career import (
    build_learning_needs,
    build_priorities,
    classify_evidence,
    normalize_skill,
    rank_courses,
)


def test_normalization_uses_only_verified_exact_aliases():
    aliases = {"postgres": ("PostgreSQL", "reviewed:dba-1")}
    assert (
        normalize_skill("Postgres", ["PostgreSQL", "SQL"], aliases).canonical_name == "PostgreSQL"
    )
    assert normalize_skill("SQL", ["PostgreSQL", "SQL"], aliases).canonical_name == "SQL"
    assert normalize_skill("Power BI", ["PostgreSQL", "SQL"], aliases).canonical_name is None
    assert normalize_skill("Django", ["Python"], {}).canonical_name is None


def test_quote_alone_does_not_prove_semantic_support_and_negative_stays_uncertain():
    requirements = [
        {"requirement_id": "r1", "text": "Python", "importance": "required"},
        {"requirement_id": "r2", "text": "Django", "importance": "preferred"},
    ]
    profile = {
        "facts": [
            {
                "fact_id": "f1",
                "category": "experience",
                "text": "Belum pernah menggunakan Django",
                "confirmation": "confirmed",
                "evidence_refs": ["e1"],
            }
        ],
        "evidence_blocks": [{"evidence_id": "e1", "quote": "Belum pernah menggunakan Django"}],
    }
    candidates = [
        {
            "requirement_id": "r1",
            "fact_id": "f1",
            "evidence_id": "e1",
            "quote": "Belum pernah menggunakan Django",
        },
        {
            "requirement_id": "r2",
            "fact_id": "f1",
            "evidence_id": "e1",
            "quote": "Belum pernah menggunakan Django",
        },
    ]
    results = classify_evidence(requirements, candidates, profile, ["Python", "Django"], {})
    assert [item["status"] for item in results] == ["uncertain", "uncertain"]
    assert results[0]["action"] == "clarify"


def test_absent_evidence_is_not_found_and_or_group_has_one_learning_need():
    requirements = [
        {
            "requirement_id": "r1",
            "text": "Power BI",
            "importance": "required",
            "alternative_group_id": "g1",
            "alternative_logic": "or",
        },
        {
            "requirement_id": "r2",
            "text": "Tableau",
            "importance": "required",
            "alternative_group_id": "g1",
            "alternative_logic": "or",
        },
    ]
    mappings = classify_evidence(requirements, [], {"facts": [], "evidence_blocks": []}, [], {})
    assert all(item["status"] == "not_found" for item in mappings)
    skills = ["Power BI", "Tableau"]
    needs = build_learning_needs("s1", 1, requirements, mappings, skills)
    assert len(needs) == 1
    assert needs[0]["skill_names"] == ["Power BI", "Tableau"]
    assert needs[0]["confirmation_state"] == "pending"
    assert (
        needs[0]["learning_need_id"]
        == build_learning_needs("s1", 1, requirements, mappings, skills)[0]["learning_need_id"]
    )


def test_non_skill_requirements_are_not_learning_needs():
    requirements = [
        {
            "requirement_id": "r1",
            "text": "Pendidikan S1 Teknik Informatika",
            "importance": "required",
        },
        {"requirement_id": "r2", "text": "Pengalaman kerja 2-5 tahun", "importance": "required"},
        {"requirement_id": "r3", "text": "Menguasai SQL", "importance": "required"},
    ]
    mappings = [{"requirement_id": f"r{i}", "status": "not_found"} for i in (1, 2, 3)]
    needs = build_learning_needs("s1", 1, requirements, mappings, ["SQL"])
    assert [need["skill_names"] for need in needs] == [["SQL"]]


def test_or_group_does_not_create_learning_need_when_one_alternative_is_supported():
    requirements = [
        {
            "requirement_id": "r1",
            "text": "Power BI",
            "importance": "required",
            "alternative_group_id": "g1",
            "alternative_logic": "or",
        },
        {
            "requirement_id": "r2",
            "text": "Tableau",
            "importance": "required",
            "alternative_group_id": "g1",
            "alternative_logic": "or",
        },
    ]
    mappings = [
        {"requirement_id": "r1", "status": "supported"},
        {"requirement_id": "r2", "status": "not_found"},
    ]
    assert build_learning_needs("s1", 1, requirements, mappings) == []
    priority = build_priorities(requirements, mappings)[0]
    assert priority["related_requirement_ids"] == ["r1", "r2"]
    assert priority["action"] == "maintain"


def test_learning_need_normalizes_only_reviewed_aliases_for_course_matching():
    requirements = [{"requirement_id": "r1", "text": "Postgres", "importance": "required"}]
    mappings = [{"requirement_id": "r1", "status": "not_found"}]
    aliases = {"postgres": ("PostgreSQL", "reviewed:catalog-alias-1")}
    needs = build_learning_needs("s1", 1, requirements, mappings, ["PostgreSQL"], aliases)
    assert needs[0]["skill_names"] == ["PostgreSQL"]
    assert "Postgres → PostgreSQL (reviewed:catalog-alias-1)" in needs[0]["reason"]

    now = datetime(2026, 12, 5, tzinfo=UTC)
    course = {
        "course_id": "00000000-0000-0000-0000-000000000004",
        "eligible": True,
        "skill_tags": ["PostgreSQL"],
        "metadata_verified_at": now,
        "next_check_at": now + timedelta(days=1),
    }
    needs[0]["confirmation_state"] = "willing_to_learn"
    assert rank_courses([course], needs, {"r1": {"importance": "required"}}, {}, now=now)


def test_targeted_negation_and_related_but_insufficient_evidence():
    requirements = [
        {"requirement_id": "r1", "text": "Python", "importance": "required"},
        {"requirement_id": "r2", "text": "SQL", "importance": "required"},
    ]
    profile = {
        "facts": [
            {
                "fact_id": "f1",
                "category": "skill",
                "text": "Python",
                "confirmation": "confirmed",
                "evidence_refs": ["e1"],
            },
            {
                "fact_id": "f2",
                "category": "project",
                "text": "Menggunakan SQL pada proyek kelas",
                "confirmation": "confirmed",
                "evidence_refs": ["e2"],
            },
        ],
        "evidence_blocks": [
            {"evidence_id": "e1", "quote": "Mahir Python. Belum pernah menggunakan Django."},
            {"evidence_id": "e2", "quote": "Menggunakan SQL pada proyek kelas"},
        ],
    }
    candidates = [
        {"requirement_id": "r1", "fact_id": "f1", "evidence_id": "e1", "quote": "Mahir Python"},
        {"requirement_id": "r2", "fact_id": "f2", "evidence_id": "e2", "quote": "Menggunakan SQL"},
    ]
    result = classify_evidence(requirements, candidates, profile, ["Python", "SQL"], {})
    assert [item["status"] for item in result] == ["supported", "insufficient"]
    assert result[1]["action"] == "improve_cv"


def test_negative_source_quote_overrides_a_positive_extraction_candidate():
    requirements = [{"requirement_id": "r1", "text": "Python", "importance": "required"}]
    profile = {
        "facts": [
            {
                "fact_id": "f1",
                "category": "skill",
                "text": "Python",
                "confirmation": "confirmed",
                "evidence_refs": ["e1"],
            }
        ],
        "evidence_blocks": [
            {"evidence_id": "e1", "quote": "Belum pernah menggunakan Python secara langsung."}
        ],
    }
    candidates = [
        {
            "requirement_id": "r1",
            "fact_id": "f1",
            "evidence_id": "e1",
            "quote": "Belum pernah menggunakan Python secara langsung.",
        }
    ]
    result = classify_evidence(requirements, candidates, profile, ["Python"], {})
    assert result[0]["status"] == "uncertain"
    assert result[0]["action"] == "clarify"


def test_course_ranking_uses_weighted_components_and_hard_filters():
    now = datetime(2026, 12, 5, tzinfo=UTC)
    course = {
        "course_id": "00000000-0000-0000-0000-000000000001",
        "eligible": True,
        "skill_tags": ["Python"],
        "metadata_verified_at": now,
        "next_check_at": now + timedelta(days=7),
        "access_price_amount": 0,
        "currency": "IDR",
        "language": "id-ID",
        "difficulty": "beginner",
        "duration_minutes": 60,
        "prerequisite_fit": 1.0,
    }
    need = {
        "requirement_id": "r1",
        "skill_names": ["Python"],
        "confirmation_state": "willing_to_learn",
    }
    preferences = {
        "max_budget": 0,
        "currency": "IDR",
        "language": "id-ID",
        "language_mandatory": True,
        "max_duration_minutes": 120,
        "duration_mandatory": True,
        "difficulty": "beginner",
        "difficulty_mandatory": True,
    }
    ranked = rank_courses(
        [course], [need], {"r1": {"importance": "required"}}, preferences, now=now
    )
    assert len(ranked) == 1
    assert ranked[0].rank == 1.0

    unknown_language = {**course, "course_id": "2", "language": None}
    assert (
        rank_courses(
            [unknown_language], [need], {"r1": {"importance": "required"}}, preferences, now=now
        )
        == []
    )


def test_course_ranking_excludes_paid_and_stale_records():
    now = datetime(2026, 12, 5, tzinfo=UTC)
    base = {
        "eligible": True,
        "skill_tags": ["Python"],
        "metadata_verified_at": now,
        "next_check_at": now + timedelta(days=1),
        "access_price_amount": 10,
        "currency": "IDR",
        "course_id": "1",
    }
    needs = [
        {
            "requirement_id": "r1",
            "skill_names": ["Python"],
            "confirmation_state": "willing_to_learn",
        }
    ]
    reqs = {"r1": {"importance": "required"}}
    assert rank_courses([base], needs, reqs, {"max_budget": 0, "currency": "IDR"}, now=now) == []
    stale = {**base, "access_price_amount": 0, "next_check_at": now - timedelta(seconds=1)}
    assert rank_courses([stale], needs, reqs, {}, now=now) == []


def test_course_matching_one_or_alternative_qualifies_the_need():
    now = datetime(2026, 12, 5, tzinfo=UTC)
    course = {
        "course_id": "1",
        "eligible": True,
        "skill_tags": ["SQL"],
        "skill_weights": {},
        "metadata_verified_at": now,
        "next_check_at": now + timedelta(days=1),
    }
    need = {
        "requirement_id": "r1",
        "skill_names": ["SQL", "Tableau"],
        "alternative_logic": "or",
        "confirmation_state": "willing_to_learn",
    }
    ranked = rank_courses([course], [need], {"r1": {"importance": "required"}}, {}, now=now)
    assert len(ranked) == 1
    assert ranked[0].skill_relevance == 1.0

    zero_relevance = {**course, "skill_weights": {"sql": 0.0}}
    assert (
        rank_courses([zero_relevance], [need], {"r1": {"importance": "required"}}, {}, now=now)
        == []
    )


@pytest.mark.parametrize(
    ("field", "unknown_value", "mismatched_value", "preference"),
    [
        (
            "language",
            None,
            "en",
            {"language": "id-ID", "language_mandatory": True},
        ),
        (
            "duration_minutes",
            None,
            121,
            {"max_duration_minutes": 120, "duration_mandatory": True},
        ),
        (
            "difficulty",
            None,
            "advanced",
            {"difficulty": "beginner", "difficulty_mandatory": True},
        ),
    ],
)
def test_mandatory_course_preferences_reject_unknown_and_mismatched_metadata(
    field, unknown_value, mismatched_value, preference
):
    now = datetime(2026, 12, 5, tzinfo=UTC)
    course = {
        "course_id": "00000000-0000-0000-0000-000000000003",
        "eligible": True,
        "skill_tags": ["Python"],
        "metadata_verified_at": now,
        "next_check_at": now + timedelta(days=1),
        "language": "id-ID",
        "duration_minutes": 60,
        "difficulty": "beginner",
    }
    need = {
        "requirement_id": "r1",
        "skill_names": ["Python"],
        "confirmation_state": "willing_to_learn",
    }
    for value in (unknown_value, mismatched_value):
        candidate = {**course, field: value}
        assert (
            rank_courses(
                [candidate], [need], {"r1": {"importance": "required"}}, preference, now=now
            )
            == []
        )


def test_normalization_finds_single_skill_inside_requirement_sentence():
    skills = ["Python", "SQL", "PostgreSQL", "Microsoft Excel"]
    aliases = {"excel": ("Microsoft Excel", "reviewed:alias-excel")}
    assert (
        normalize_skill("Wajib menguasai Python untuk analisis data.", skills, aliases)
    ).canonical_name == "Python"
    assert normalize_skill("Menguasai PostgreSQL", skills, aliases).canonical_name == "PostgreSQL"
    excel = normalize_skill("Pengalaman dengan Excel", skills, aliases)
    assert (excel.canonical_name, excel.provenance) == ("Microsoft Excel", "reviewed:alias-excel")
    # Lebih dari satu skill dalam satu kalimat tidak ditebak.
    assert normalize_skill("Python atau SQL", skills, aliases).canonical_name is None
    assert normalize_skill("Sedang tidak bekerja", skills, aliases).canonical_name is None


def test_free_course_passes_budget_in_any_currency():
    now = datetime(2026, 12, 5, tzinfo=UTC)
    course = {
        "course_id": "1",
        "eligible": True,
        "skill_tags": ["Python"],
        "metadata_verified_at": now,
        "next_check_at": now + timedelta(days=1),
        "access_price_amount": 0.0,
        "currency": "USD",
    }
    needs = [
        {
            "requirement_id": "r1",
            "skill_names": ["Python"],
            "confirmation_state": "willing_to_learn",
        }
    ]
    reqs = {"r1": {"importance": "required"}}
    budget = {"max_budget": 1_000_000, "currency": "IDR"}
    assert rank_courses([course], needs, reqs, budget, now=now)
    paid = {**course, "access_price_amount": 10.0}
    assert rank_courses([paid], needs, reqs, budget, now=now) == []
