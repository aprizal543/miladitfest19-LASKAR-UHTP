import asyncio
import json

import pytest

from app.ai.tasks import (
    CV_SCHEMA,
    JOB_SCHEMA,
    MAP_SCHEMA,
    AIValidationError,
    FactResponse,
    RequirementResponse,
    extract_cv,
    extract_job,
    map_evidence,
)
from app.parsers.documents import EvidenceBlock

CV = [EvidenceBlock("cv-b1", "cv", "Proyek Python untuk analisis data", paragraph=1)]
JD = [EvidenceBlock("jd-b1", "jd", "Python wajib; SQL atau R diutamakan", paragraph=1)]


class FakeAdapter:
    def __init__(self, payload):
        self.payload = payload
        self.calls = []

    async def generate(self, task, prompt, schema):
        self.calls.append((task, prompt, schema))
        return json.dumps(self.payload)


def test_cv_extraction_is_grounded_and_skill_is_one_fact():
    adapter = FakeAdapter(
        {
            "facts": [
                {"category": "skill", "value": "Python", "evidence_id": "cv-b1", "quote": "Python"}
            ]
        }
    )
    result = asyncio.run(extract_cv(adapter, CV))
    assert result[0].fact_id == "f1"
    assert result[0].category == "skill"
    assert adapter.calls[0][0] == "cv_extraction"
    assert "Proyek Python" in adapter.calls[0][1]


@pytest.mark.parametrize(
    "payload",
    [
        {"facts": [{"category": "skill", "value": "SQL", "evidence_id": "cv-b1", "quote": "SQL"}]},
        {
            "facts": [
                {
                    "category": "skill",
                    "value": "Python",
                    "evidence_id": "missing",
                    "quote": "Python",
                }
            ]
        },
        {
            "facts": [
                {
                    "category": "unknown",
                    "value": "Python",
                    "evidence_id": "cv-b1",
                    "quote": "Python",
                }
            ]
        },
        {
            "facts": [
                {"category": "skill", "value": "Python", "evidence_id": "cv-b1", "quote": "Python"}
            ]
            * 2
        },
    ],
)
def test_cv_rejects_unsupported_invalid_or_duplicate_facts(payload):
    with pytest.raises(AIValidationError):
        asyncio.run(extract_cv(FakeAdapter(payload), CV))


def test_job_preserves_or_group_and_importance():
    adapter = FakeAdapter(
        {
            "requirements": [
                {
                    "label": "SQL",
                    "importance": "preferred",
                    "group_id": "g1",
                    "group_logic": "OR",
                    "evidence_id": "jd-b1",
                    "quote": "SQL",
                },
                {
                    "label": "R",
                    "importance": "preferred",
                    "group_id": "g1",
                    "group_logic": "OR",
                    "evidence_id": "jd-b1",
                    "quote": "R diutamakan",
                },
            ]
        }
    )
    result = asyncio.run(extract_job(adapter, JD))
    assert [item.group_logic for item in result] == ["OR", "OR"]
    assert all(item.importance == "preferred" for item in result)


def test_job_prompt_receives_target_title_as_context_only():
    adapter = FakeAdapter({"requirements": []})
    asyncio.run(extract_job(adapter, JD, target_title="Data Analyst"))
    assert '"target_title": "Data Analyst"' in adapter.calls[0][1]


def test_mapping_keeps_semantics_unconfirmed_and_checks_fact_refs():
    facts = asyncio.run(
        extract_cv(
            FakeAdapter(
                {
                    "facts": [
                        {
                            "category": "skill",
                            "value": "Python",
                            "evidence_id": "cv-b1",
                            "quote": "Python",
                        }
                    ]
                }
            ),
            CV,
        )
    )
    requirements = asyncio.run(
        extract_job(
            FakeAdapter(
                {
                    "requirements": [
                        {
                            "label": "Python",
                            "importance": "required",
                            "group_id": "",
                            "group_logic": "NONE",
                            "evidence_id": "jd-b1",
                            "quote": "Python wajib",
                        }
                    ]
                }
            ),
            JD,
        )
    )
    adapter = FakeAdapter(
        {
            "links": [
                {
                    "requirement_id": "r1",
                    "fact_id": "f1",
                    "evidence_id": "cv-b1",
                    "quote": "Python",
                    "suggestion": "Jelaskan proyek Python lebih rinci",
                }
            ]
        }
    )
    result = asyncio.run(map_evidence(adapter, facts, requirements, CV))
    assert result[0].status == "uncertain"
    assert result[0].suggestion == "Jelaskan proyek Python lebih rinci"
    with pytest.raises(AIValidationError):
        asyncio.run(
            map_evidence(
                FakeAdapter(
                    {
                        "links": [
                            {
                                "requirement_id": "r1",
                                "fact_id": "other",
                                "evidence_id": "cv-b1",
                                "quote": "Python",
                                "suggestion": "",
                            }
                        ]
                    }
                ),
                facts,
                requirements,
                CV,
            )
        )


def test_invalid_json_is_distinct_from_domain_validation():
    class RawAdapter:
        async def generate(self, _task, _prompt, _schema):
            return "{"

    with pytest.raises(AIValidationError, match="invalid_json"):
        asyncio.run(extract_cv(RawAdapter(), CV))


def test_provider_schemas_have_explicit_enums_without_additional_properties():
    cv_item = CV_SCHEMA["properties"]["facts"]["items"]
    job_item = JOB_SCHEMA["properties"]["requirements"]["items"]
    assert cv_item["properties"]["category"]["enum"] == [
        "education",
        "skill",
        "experience",
        "project",
        "certification",
        "other",
    ]
    assert job_item["properties"]["importance"]["enum"] == ["required", "preferred", "unspecified"]
    assert job_item["properties"]["group_logic"]["enum"] == ["NONE", "AND", "OR"]
    # Gemini responseSchema tidak mengenal additionalProperties; extra field ditolak Pydantic.
    for schema in (CV_SCHEMA, JOB_SCHEMA, MAP_SCHEMA):
        assert "additionalProperties" not in json.dumps(schema)
    assert "maxItems" not in CV_SCHEMA["properties"]["facts"]
    assert "maxItems" not in JOB_SCHEMA["properties"]["requirements"]
    assert FactResponse.model_fields["facts"].metadata[0].max_length == 100
    assert RequirementResponse.model_fields["requirements"].metadata[0].max_length == 100


def test_cv_prompt_is_task_specific_and_preserves_years():
    adapter = FakeAdapter({"facts": []})
    asyncio.run(extract_cv(adapter, CV))
    prompt = adapter.calls[0][1]
    for item in (
        "education",
        "certification",
        "satu fakta terpisah",
        "rentang tahun",
        "quote persis",
    ):
        assert item.casefold() in prompt.casefold()


@pytest.mark.parametrize(
    "fact",
    [
        {"category": "unknown", "value": "Python", "evidence_id": "cv-b1", "quote": "Python"},
        {"category": "skill", "value": None, "evidence_id": "cv-b1", "quote": "Python"},
        {
            "category": "skill",
            "value": "Python",
            "evidence_id": "cv-b1",
            "quote": "Python",
            "extra": "x",
        },
        {"category": "skill", "value": "x" * 301, "evidence_id": "cv-b1", "quote": "Python"},
    ],
)
def test_cv_domain_validation_is_strict_and_reports_safe_paths(fact):
    adapter = FakeAdapter({"facts": [fact]})
    with pytest.raises(AIValidationError) as error:
        asyncio.run(extract_cv(adapter, CV))
    assert error.value.code == "domain_validation"
    assert error.value.field_errors
    assert all(len(path) < 120 and "x" * 20 not in path for path, _kind in error.value.field_errors)


def test_job_prompt_defines_groups_and_title_as_context_only():
    adapter = FakeAdapter({"requirements": []})
    asyncio.run(extract_job(adapter, JD, target_title="Data Analyst"))
    prompt = adapter.calls[0][1]
    for item in (
        "required",
        "preferred",
        "unspecified",
        "NONE",
        "AND",
        "OR",
        "group_id",
        "Data Analyst",
    ):
        assert item.casefold() in prompt.casefold()
    assert "Judul jabatan hanya konteks" in prompt


@pytest.mark.parametrize(
    "requirements,code",
    [
        (
            [
                {
                    "label": "SQL",
                    "importance": "preferred",
                    "group_id": "g",
                    "group_logic": "OR",
                    "evidence_id": "jd-b1",
                    "quote": "SQL",
                }
            ],
            "inconsistent_group",
        ),
        (
            [
                {
                    "label": "SQL",
                    "importance": "required",
                    "group_id": "",
                    "group_logic": "NONE",
                    "evidence_id": "jd-b1",
                    "quote": "SQL",
                },
                {
                    "label": " sql ",
                    "importance": "required",
                    "group_id": "",
                    "group_logic": "NONE",
                    "evidence_id": "jd-b1",
                    "quote": "SQL",
                },
            ],
            "duplicate_requirement",
        ),
        (
            [
                {
                    "label": "SQL",
                    "importance": "required",
                    "group_id": "g",
                    "group_logic": "OR",
                    "evidence_id": "jd-b1",
                    "quote": "SQL",
                },
                {
                    "label": "R",
                    "importance": "preferred",
                    "group_id": "g",
                    "group_logic": "OR",
                    "evidence_id": "jd-b1",
                    "quote": "R diutamakan",
                },
            ],
            "inconsistent_group",
        ),
    ],
)
def test_job_rejects_invalid_groups_and_duplicate_requirements(requirements, code):
    with pytest.raises(AIValidationError, match=code):
        asyncio.run(extract_job(FakeAdapter({"requirements": requirements}), JD))


def test_job_domain_validation_rejects_null_extra_and_invalid_enum():
    adapter = FakeAdapter(
        {
            "requirements": [
                {
                    "label": None,
                    "importance": "mandatory",
                    "group_id": "",
                    "group_logic": "NONE",
                    "evidence_id": "jd-b1",
                    "quote": "SQL",
                    "extra": True,
                }
            ]
        }
    )
    with pytest.raises(AIValidationError) as error:
        asyncio.run(extract_job(adapter, JD))
    assert error.value.code == "domain_validation"
    assert {kind for _path, kind in error.value.field_errors} >= {
        "literal_error",
        "string_type",
        "extra_forbidden",
    }


def test_job_rejects_missing_fields_and_invalid_source_evidence():
    missing = FakeAdapter({"requirements": [{"label": "SQL"}]})
    with pytest.raises(AIValidationError) as missing_error:
        asyncio.run(extract_job(missing, JD))
    assert missing_error.value.code == "domain_validation"
    assert any("importance" in path for path, _kind in missing_error.value.field_errors)

    invalid_evidence = FakeAdapter(
        {
            "requirements": [
                {
                    "label": "Python",
                    "importance": "required",
                    "group_id": "",
                    "group_logic": "NONE",
                    "evidence_id": "jd-b1",
                    "quote": "Kalimat yang tidak ada.",
                }
            ]
        }
    )
    with pytest.raises(AIValidationError, match="invalid_evidence"):
        asyncio.run(extract_job(invalid_evidence, JD))


def test_job_preserves_and_or_groups_importance_and_negation():
    blocks = [
        EvidenceBlock(
            "jd-complex",
            "jd",
            "Python dan FastAPI wajib serta salah satu PostgreSQL atau MySQL; "
            "Docker lebih disukai, tetapi sertifikasi AWS tidak diperlukan.",
            paragraph=1,
        )
    ]
    payload = {
        "requirements": [
            {
                "label": "Python",
                "importance": "required",
                "group_id": "and-1",
                "group_logic": "AND",
                "evidence_id": "jd-complex",
                "quote": "Python dan FastAPI wajib",
            },
            {
                "label": "FastAPI",
                "importance": "required",
                "group_id": "and-1",
                "group_logic": "AND",
                "evidence_id": "jd-complex",
                "quote": "Python dan FastAPI wajib",
            },
            {
                "label": "PostgreSQL",
                "importance": "required",
                "group_id": "or-1",
                "group_logic": "OR",
                "evidence_id": "jd-complex",
                "quote": "salah satu PostgreSQL atau MySQL",
            },
            {
                "label": "MySQL",
                "importance": "required",
                "group_id": "or-1",
                "group_logic": "OR",
                "evidence_id": "jd-complex",
                "quote": "salah satu PostgreSQL atau MySQL",
            },
            {
                "label": "Docker",
                "importance": "preferred",
                "group_id": "",
                "group_logic": "NONE",
                "evidence_id": "jd-complex",
                "quote": "Docker lebih disukai",
            },
        ]
    }
    result = asyncio.run(extract_job(FakeAdapter(payload), blocks))
    assert [item.group_logic for item in result] == ["AND", "AND", "OR", "OR", "NONE"]
    assert [item.importance for item in result] == [
        "required",
        "required",
        "required",
        "required",
        "preferred",
    ]

    negated = FakeAdapter(
        {
            "requirements": [
                {
                    "label": "AWS certification",
                    "importance": "required",
                    "group_id": "",
                    "group_logic": "NONE",
                    "evidence_id": "jd-complex",
                    "quote": "sertifikasi AWS tidak diperlukan",
                }
            ]
        }
    )
    with pytest.raises(AIValidationError, match="negated_requirement"):
        asyncio.run(extract_job(negated, blocks))


def test_sdk_schema_objects_validate_offline():
    from google.genai import types

    types.Schema.model_validate(CV_SCHEMA)
    types.Schema.model_validate(JOB_SCHEMA)
    types.GenerateContentConfig(
        response_mime_type="application/json", response_schema=CV_SCHEMA
    ).model_dump(by_alias=True, exclude_none=True)
    types.GenerateContentConfig(
        response_mime_type="application/json", response_schema=JOB_SCHEMA
    ).model_dump(by_alias=True, exclude_none=True)
