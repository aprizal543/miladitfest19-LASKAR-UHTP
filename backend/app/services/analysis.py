"""Orchestrates the three approved LLM tasks and deterministic post-processing."""

from uuid import UUID

from app.ai.tasks import Fact, Requirement, extract_job, map_evidence
from app.domain.career import (
    build_grounded_suggestions,
    build_learning_needs,
    build_priorities,
    classify_evidence,
)
from app.parsers.documents import EvidenceBlock, parse_job_description
from app.services.sessions import AnalysisSession, AnalysisSessionStore


def _blocks(profile: dict) -> list[EvidenceBlock]:
    return [
        EvidenceBlock(item["evidence_id"], "cv", item["quote"])
        for item in profile.get("evidence_blocks", [])
    ]


def build_confirmed_facts(profile: dict) -> tuple[Fact, ...]:
    blocks = {item.evidence_id: item.text for item in _blocks(profile)}
    facts = []
    for item in profile.get("facts", []):
        if item.get("confirmation") != "confirmed" or not item.get("evidence_refs"):
            continue
        evidence_id = item["evidence_refs"][0]
        quote = blocks.get(evidence_id)
        if quote:
            facts.append(Fact(item["fact_id"], item["category"], item["text"], evidence_id, quote))
    return tuple(facts)


def _requirement_dto(item: Requirement) -> dict:
    is_grouped = item.group_logic != "NONE"
    return {
        "requirement_id": item.requirement_id,
        "text": item.label,
        "source_quote": item.quote,
        "importance": item.importance,
        "alternative_group_id": item.group_id if is_grouped else None,
        "alternative_logic": item.group_logic.lower() if is_grouped else None,
        "evidence_refs": [item.evidence_id],
    }


async def run_analysis(
    adapter,
    store: AnalysisSessionStore,
    snapshot: AnalysisSession,
    canonical_skills: list[str],
    aliases: dict[str, tuple[str, str]],
) -> None:
    analysis_id = snapshot.current_analysis_id
    if analysis_id is None or snapshot.cv_profile is None or snapshot.job_description is None:
        store.fail_analysis(
            snapshot.session_id,
            snapshot.owner_user_id,
            snapshot.auth_session_id,
            analysis_id or UUID(int=0),
            snapshot.analysis_revision,
            snapshot.revision,
            "invalid_analysis_input",
        )
        return

    try:
        parsed_jd = parse_job_description(snapshot.job_description)
        jd_requirements = await extract_job(
            adapter, list(parsed_jd.evidence), target_title=snapshot.target_title
        )
        cv_facts = build_confirmed_facts(snapshot.cv_profile)
        links = await map_evidence(adapter, cv_facts, jd_requirements, _blocks(snapshot.cv_profile))
        requirements = [_requirement_dto(item) for item in jd_requirements]
        candidates = [
            {
                "requirement_id": item.requirement_id,
                "fact_id": item.fact_id,
                "evidence_id": item.evidence_id,
                "quote": item.quote,
            }
            for item in links
        ]
        mappings = classify_evidence(
            requirements, candidates, snapshot.cv_profile, canonical_skills, aliases
        )
        priorities = build_priorities(requirements, mappings)
        suggestion_candidates = [{"fact_refs": [item.fact_id]} for item in links]
        suggestions = build_grounded_suggestions(snapshot.cv_profile, suggestion_candidates)
        learning_needs = build_learning_needs(
            str(snapshot.session_id),
            snapshot.analysis_revision,
            requirements,
            mappings,
            canonical_skills,
            aliases,
        )
        result = {
            "analysis_id": str(analysis_id),
            "analysis_revision": snapshot.analysis_revision,
            "state": "analysis_ready",
            "requirements": requirements,
            "evidence_mappings": mappings,
            "development_priorities": priorities,
            "cv_suggestions": suggestions,
            "learning_needs": learning_needs,
            "limitations": [
                "Kutipan yang cocok belum otomatis membuktikan keterkaitan semantik.",
                (
                    "Belum ditemukan pada CV tidak berarti pengguna tidak menguasai "
                    "keterampilan tersebut."
                ),
                "Status dan prioritas adalah bantuan persiapan karier, bukan skor kelayakan kerja.",
            ],
        }
    except Exception as exc:
        safe_code = getattr(exc, "code", "analysis_failed")
        store.fail_analysis(
            snapshot.session_id,
            snapshot.owner_user_id,
            snapshot.auth_session_id,
            analysis_id,
            snapshot.analysis_revision,
            snapshot.revision,
            safe_code,
        )
        return

    store.publish_analysis(
        snapshot.session_id,
        snapshot.owner_user_id,
        snapshot.auth_session_id,
        analysis_id,
        snapshot.analysis_revision,
        snapshot.revision,
        result,
    )
