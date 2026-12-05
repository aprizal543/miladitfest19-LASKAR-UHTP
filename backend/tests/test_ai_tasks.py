import asyncio
import json

import pytest

from app.ai.tasks import AIValidationError, extract_cv, extract_job, map_evidence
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
