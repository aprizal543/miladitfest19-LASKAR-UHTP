import json
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from io import BytesIO
from threading import Barrier
from uuid import UUID

import pytest
from docx import Document
from fastapi.testclient import TestClient

from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.config import Settings
from app.main import create_app
from app.services.sessions import (
    AnalysisSessionStore,
    InvalidSessionTransition,
    SessionCapacityReached,
    SessionLimitReached,
    SessionNotFound,
    SessionRevoked,
    StaleSessionETag,
)


def test_revocation_fence_blocks_session_created_by_request_already_in_flight():
    store = AnalysisSessionStore()
    store.revoke_auth_session("auth-a")

    with pytest.raises(SessionRevoked):
        store.create("user-a", "auth-a")


def test_user_revocation_fence_blocks_new_sessions_for_revoked_user():
    store = AnalysisSessionStore()
    store.revoke_user("user-a")

    with pytest.raises(SessionRevoked):
        store.create("user-a", "auth-b")


def test_cv_upload_error_codes_match_frozen_api_contract():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="user-a", session_id="auth-a"
    )
    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        session_id = created.json()["session_id"]
        headers = {"If-Match": created.headers["etag"]}

        unsupported = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            content=b"synthetic document",
            headers={**headers, "Content-Type": "application/octet-stream"},
        )
        assert unsupported.status_code == 415
        assert unsupported.json()["error"]["code"] == "unsupported_document"

        unavailable = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            data={"consent": "true"},
            files={"file": ("synthetic.pdf", b"synthetic", "application/pdf")},
            headers=headers,
        )
        assert unavailable.status_code == 503
        assert unavailable.json()["error"]["code"] == "ai_unavailable"


def test_session_store_limits_active_sessions_per_user_and_globally():
    store = AnalysisSessionStore(max_sessions=4, max_sessions_per_user=2)
    store.create("user-a", "auth-a")
    store.create("user-a", "auth-a")
    with pytest.raises(SessionLimitReached):
        store.create("user-a", "auth-a")
    store.create("user-b", "auth-b")
    store.create("user-c", "auth-c")
    with pytest.raises(SessionCapacityReached):
        store.create("user-d", "auth-d")


def test_creation_and_get_refresh_expiry_without_revision_change():
    now = datetime(2026, 12, 5, 10, tzinfo=UTC)
    store = AnalysisSessionStore(clock=lambda: now)
    created = store.create("user-a", "auth-a")

    now += timedelta(minutes=5)
    view = store.get(created.session_id, "user-a", "auth-a")

    assert view.revision == 0
    assert view.state == "created"
    assert view.expires_at == now + timedelta(hours=1)
    assert view.etag != created.etag


def test_other_user_or_auth_session_get_is_non_disclosing():
    store = AnalysisSessionStore()
    created = store.create("user-a", "auth-a")

    with pytest.raises(SessionNotFound):
        store.get(created.session_id, "user-b", "auth-a")
    with pytest.raises(SessionNotFound):
        store.get(created.session_id, "user-a", "auth-b")


def test_stale_mutation_does_not_change_session_or_activity():
    now = datetime(2026, 12, 5, 10, tzinfo=UTC)
    store = AnalysisSessionStore(clock=lambda: now)
    created = store.create("user-a", "auth-a")
    current = store.mutate(
        created.session_id, "user-a", "auth-a", created.etag, state="awaiting_cv"
    )
    previous_activity = current.last_activity_at
    now += timedelta(minutes=2)

    with pytest.raises(StaleSessionETag):
        store.mutate(created.session_id, "user-a", "auth-a", created.etag, state="cv_processing")

    after = store.peek(created.session_id)
    assert after.revision == 1
    assert after.state == "awaiting_cv"
    assert after.last_activity_at == previous_activity


def test_effective_expiry_uses_absolute_lifetime():
    now = datetime(2026, 12, 5, 10, tzinfo=UTC)
    store = AnalysisSessionStore(clock=lambda: now)
    created = store.create("user-a", "auth-a")
    for _ in range(4):
        now += timedelta(minutes=50)
        view = store.get(created.session_id, "user-a", "auth-a")

    assert view.expires_at == created.created_at + timedelta(hours=4)


def test_inactive_session_expires_and_is_removed_from_store():
    now = datetime(2026, 12, 5, 10, tzinfo=UTC)
    store = AnalysisSessionStore(clock=lambda: now)
    created = store.create("user-a", "auth-a")
    now += timedelta(minutes=61)

    with pytest.raises(SessionNotFound):
        store.get(created.session_id, "user-a", "auth-a")
    assert store.count() == 0


def test_revocation_removes_and_fences_sessions_by_owner_or_auth_session():
    store = AnalysisSessionStore()
    session_a = store.create("user-a", "auth-a")
    session_b = store.create("user-a", "auth-b")
    session_c = store.create("user-c", "auth-a")

    store.revoke_auth_session("auth-a")
    store.revoke_user("user-a")

    for session in (session_a, session_b, session_c):
        with pytest.raises(SessionNotFound):
            store.get(session.session_id, "user-a" if session != session_c else "user-c", "auth-a")


def test_two_mutations_with_same_etag_only_allow_one():
    store = AnalysisSessionStore()
    created = store.create("user-a", "auth-a")
    barrier = Barrier(2)

    def mutate(state):
        barrier.wait()
        try:
            return store.mutate(created.session_id, "user-a", "auth-a", created.etag, state=state)
        except StaleSessionETag:
            return "stale"

    with ThreadPoolExecutor(max_workers=2) as executor:
        results = list(executor.map(mutate, ["awaiting_cv", "awaiting_cv_confirmation"]))
    assert sum(result == "stale" for result in results) == 1
    assert store.peek(created.session_id).revision == 1


def test_invalid_session_state_transition_is_rejected():
    store = AnalysisSessionStore()
    created = store.create("user-a", "auth-a")
    with pytest.raises(InvalidSessionTransition):
        store.mutate(
            created.session_id,
            "user-a",
            "auth-a",
            created.etag,
            state="analysis_ready",
        )


def test_stale_background_analysis_cannot_publish_after_deletion_or_input_change():
    store = AnalysisSessionStore()
    created = store.create("user-a", "auth-a")
    awaiting = store.mutate(
        created.session_id,
        "user-a",
        "auth-a",
        created.etag,
        state="awaiting_cv_confirmation",
    )
    confirmed = store.mutate(
        created.session_id,
        "user-a",
        "auth-a",
        awaiting.etag,
        state="cv_confirmed",
    )
    analysis_id = UUID("00000000-0000-0000-0000-000000000333")
    processing = store.mutate(
        created.session_id,
        "user-a",
        "auth-a",
        confirmed.etag,
        state="analysis_processing",
        increment_analysis_revision=True,
        changes={"current_analysis_id": analysis_id},
    )
    changed = store.mutate(
        created.session_id,
        "user-a",
        "auth-a",
        processing.etag,
        state="cv_confirmed",
        changes={"current_analysis_id": None},
    )
    result = {"state": "analysis_ready"}
    assert not store.publish_analysis(
        created.session_id,
        "user-a",
        "auth-a",
        analysis_id,
        processing.analysis_revision,
        processing.revision,
        result,
    )
    store.delete(created.session_id, "user-a", "auth-a", changed.etag)
    assert not store.publish_analysis(
        created.session_id,
        "user-a",
        "auth-a",
        analysis_id,
        processing.analysis_revision,
        processing.revision,
        result,
    )


def test_session_api_requires_auth_and_returns_contract_etag():
    app = create_app(Settings(_env_file=None))
    with TestClient(app) as client:
        denied = client.post("/api/v1/sessions")
        assert denied.status_code == 401

        app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
            user_id="user-a", session_id="auth-a"
        )
        created = client.post("/api/v1/sessions")
        assert created.status_code == 201
        assert created.headers["etag"].startswith('"')
        payload = created.json()
        assert payload["revision"] == 0
        assert payload["state"] == "created"

        viewed = client.get(f"/api/v1/sessions/{payload['session_id']}")
        assert viewed.status_code == 200
        assert viewed.headers["etag"] != created.headers["etag"]
        assert viewed.json()["revision"] == 0


def test_session_creation_returns_contract_rate_limit_and_retry_after():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="user-a", session_id="auth-a"
    )
    for _ in range(10):
        assert (
            app.state.rate_limiter.check("user-a:session-create", limit=10, window_seconds=60)
            is None
        )

    with TestClient(app) as client:
        limited = client.post("/api/v1/sessions")

    assert limited.status_code == 429
    assert limited.json()["error"]["code"] == "rate_limited"
    assert int(limited.headers["retry-after"]) >= 1


def test_session_api_delete_requires_current_if_match():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="user-a", session_id="auth-a"
    )
    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        session_id = created.json()["session_id"]
        stale = client.delete(f"/api/v1/sessions/{session_id}", headers={"If-Match": '"stale"'})
        assert stale.status_code == 412
        assert stale.json()["error"]["code"] == "revision_conflict"
        assert stale.headers["etag"] == created.headers["etag"]

        deleted = client.delete(
            f"/api/v1/sessions/{session_id}", headers={"If-Match": created.headers["etag"]}
        )
        assert deleted.status_code == 204
        assert client.get(f"/api/v1/sessions/{session_id}").status_code == 404


class SyntheticCvAdapter:
    async def generate(self, task: str, prompt: str, schema: dict) -> str:
        assert task == "cv_extraction"
        return json.dumps(
            {
                "facts": [
                    {
                        "category": "skill",
                        "value": "Python",
                        "evidence_id": "cv-b1",
                        "quote": "Skills: Python",
                    }
                ]
            }
        )


class SyntheticWorkflowAdapter:
    def __init__(self):
        self.calls = []

    async def generate(self, task: str, prompt: str, schema: dict) -> str:
        self.calls.append(task)
        if task == "cv_extraction":
            payload = {
                "facts": [
                    {
                        "category": "skill",
                        "value": "Python",
                        "evidence_id": "cv-b1",
                        "quote": "Skills: Python",
                    }
                ]
            }
        elif task == "job_extraction":
            payload = {
                "requirements": [
                    {
                        "label": "SQL",
                        "importance": "required",
                        "group_id": "",
                        "group_logic": "NONE",
                        "evidence_id": "jd-b1",
                        "quote": "SQL wajib",
                    }
                ]
            }
            assert '"target_title": "Data Analyst"' in prompt
        elif task == "evidence_mapping":
            payload = {
                "links": [
                    {
                        "requirement_id": "r1",
                        "fact_id": "f1",
                        "evidence_id": "cv-b1",
                        "quote": "Python",
                        "suggestion": "Jelaskan proyek Python",
                    }
                ]
            }
        else:
            raise AssertionError(task)
        return json.dumps(payload)


def _synthetic_docx() -> bytes:
    document = Document()
    document.add_paragraph("Skills: Python")
    target = BytesIO()
    document.save(target)
    return target.getvalue()


def test_cv_upload_requires_consent_before_document_processing():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="user-a", session_id="auth-a"
    )
    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        session_id = created.json()["session_id"]
        denied = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            files={"consent": (None, "false")},
            headers={"If-Match": created.headers["etag"]},
        )
        assert denied.status_code == 403
        assert denied.json()["error"]["code"] == "consent_denied"
        current = app.state.analysis_sessions.peek(UUID(session_id))
        assert current.revision == 0
        assert current.cv_profile is None


def test_synthetic_cv_upload_and_confirmation_are_temporary_and_grounded():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="user-a", session_id="auth-a"
    )
    app.state.ai_processing_policy_verified = True
    app.state.ai_adapter = SyntheticCvAdapter()
    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        session_id = created.json()["session_id"]
        uploaded = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            data={"consent": "true"},
            files={
                "file": (
                    "synthetic.docx",
                    _synthetic_docx(),
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
            headers={"If-Match": created.headers["etag"]},
        )
        assert uploaded.status_code == 200, uploaded.text
        profile = uploaded.json()["cv_profile"]
        assert profile["facts"][0]["confirmation"] == "needs_confirmation"
        assert profile["evidence_blocks"][0]["quote"] == "Skills: Python"

        profile["facts"][0]["confirmation"] = "confirmed"
        confirmed = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            json={"confirmed_profile": profile, "removed_fact_ids": []},
            headers={"If-Match": uploaded.headers["etag"]},
        )
        assert confirmed.status_code == 200, confirmed.text
        assert confirmed.json()["state"] == "cv_confirmed"
        assert confirmed.json()["cv_profile"]["facts"][0]["confirmation"] == "confirmed"

        corrected_profile = confirmed.json()["cv_profile"]
        corrected_profile["facts"][0]["text"] = "Python untuk proyek sintetis"
        corrected = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            json={"confirmed_profile": corrected_profile, "removed_fact_ids": []},
            headers={"If-Match": confirmed.headers["etag"]},
        )
        assert corrected.status_code == 200, corrected.text
        corrected_fact = corrected.json()["cv_profile"]["facts"][0]
        assert corrected_fact["confirmation"] == "user_provided"
        assert corrected_fact["evidence_refs"] == []


def test_synthetic_end_to_end_analysis_uses_only_three_approved_tasks():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="user-a", session_id="auth-a"
    )
    app.state.ai_processing_policy_verified = True
    adapter = SyntheticWorkflowAdapter()
    app.state.ai_adapter = adapter
    app.state.canonical_skills = ["Python", "SQL"]
    app.state.catalog_loader = lambda: (
        [
            {
                "course_id": "00000000-0000-0000-0000-000000000007",
                "title": "Kursus SQL sintetis",
                "provider": "Penyedia sintetis",
                "official_url": "https://synthetic.invalid/course/sql",
                "skill_tags": ["SQL"],
                "skill_weights": {},
                "difficulty": "beginner",
                "language": "id-ID",
                "access_price_amount": 0,
                "currency": "IDR",
                "duration_minutes": 60,
                "prerequisites": [],
                "metadata_verified_at": datetime.now(UTC),
                "next_check_at": datetime.now(UTC) + timedelta(days=10),
                "eligible": True,
            }
        ],
        True,
    )
    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        session_id = created.json()["session_id"]
        uploaded = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            data={"consent": "true"},
            files={
                "file": (
                    "synthetic.docx",
                    _synthetic_docx(),
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
            headers={"If-Match": created.headers["etag"]},
        )
        assert uploaded.status_code == 200
        profile = uploaded.json()["cv_profile"]
        profile["facts"][0]["confirmation"] = "confirmed"
        confirmed = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            json={"confirmed_profile": profile, "removed_fact_ids": []},
            headers={"If-Match": uploaded.headers["etag"]},
        )
        accepted = client.post(
            f"/api/v1/sessions/{session_id}/analysis",
            json={
                "target_title": "Data Analyst",
                "job_description": "SQL wajib",
                "locale": "id-ID",
            },
            headers={"If-Match": confirmed.headers["etag"]},
        )
        assert accepted.status_code == 202
        assert accepted.json()["state"] == "analysis_processing"
        for _ in range(30):
            view = client.get(f"/api/v1/sessions/{session_id}")
            if view.json()["state"] == "analysis_ready":
                break
            time.sleep(0.02)
        assert view.json()["state"] == "analysis_ready", app.state.analysis_sessions.peek(
            UUID(session_id)
        ).analysis_failure_code
        result = view.json()["analysis"]
        assert result["evidence_mappings"][0]["status"] == "uncertain"
        assert result["development_priorities"][0]["action"] == "clarify"
        assert len(result["learning_needs"]) == 1
        assert result["learning_needs"][0]["confirmation_state"] == "pending"
        assert adapter.calls == [
            "cv_extraction",
            "job_extraction",
            "evidence_mapping",
        ]

        recommendation = client.post(
            f"/api/v1/sessions/{session_id}/recommendations",
            json={
                "analysis_revision": result["analysis_revision"],
                "learning_need_decisions": [
                    {
                        "learning_need_id": result["learning_needs"][0]["learning_need_id"],
                        "decision": "willing_to_learn",
                        "mastered_skill_name": None,
                    }
                ],
                "preferences": {},
            },
            headers={"If-Match": view.headers["etag"]},
        )
        assert recommendation.status_code == 200, recommendation.text
        assert recommendation.json()["state"] == "available"
        assert recommendation.json()["courses"][0]["skill_tags"] == ["SQL"]
        assert "rank" not in recommendation.json()["courses"][0]
        deleted = client.delete(
            f"/api/v1/sessions/{session_id}", headers={"If-Match": recommendation.headers["etag"]}
        )
        assert deleted.status_code == 204
        assert client.get(f"/api/v1/sessions/{session_id}").status_code == 404


def test_recommendation_decisions_reject_stale_ids_and_report_empty_catalog_states():
    app = create_app(Settings(_env_file=None))
    principal = AuthenticatedPrincipal(user_id="user-a", session_id="auth-a")
    app.dependency_overrides[require_authenticated_user] = lambda: principal
    app.state.catalog_loader = lambda: ([], False)
    session = app.state.analysis_sessions.create(principal.user_id, principal.session_id)
    need_id = str(UUID("00000000-0000-0000-0000-000000000111"))
    analysis_id = UUID("00000000-0000-0000-0000-000000000222")
    awaiting = app.state.analysis_sessions.mutate(
        session.session_id,
        principal.user_id,
        principal.session_id,
        session.etag,
        state="awaiting_cv_confirmation",
    )
    confirmed = app.state.analysis_sessions.mutate(
        session.session_id,
        principal.user_id,
        principal.session_id,
        awaiting.etag,
        state="cv_confirmed",
    )
    processing = app.state.analysis_sessions.mutate(
        session.session_id,
        principal.user_id,
        principal.session_id,
        confirmed.etag,
        state="analysis_processing",
        increment_analysis_revision=True,
        changes={"current_analysis_id": analysis_id},
    )
    ready = app.state.analysis_sessions.mutate(
        session.session_id,
        principal.user_id,
        principal.session_id,
        processing.etag,
        state="analysis_ready",
        changes={
            "analysis": {
                "analysis_id": str(analysis_id),
                "analysis_revision": 1,
                "state": "analysis_ready",
                "requirements": [{"requirement_id": "r1", "text": "SQL", "importance": "required"}],
                "evidence_mappings": [],
                "development_priorities": [
                    {
                        "skill_id": None,
                        "skill_label": "SQL",
                        "related_requirement_ids": ["r1"],
                        "action": "clarify",
                        "rationale": "Menunggu keputusan pengguna.",
                    }
                ],
                "cv_suggestions": [],
                "learning_needs": [
                    {
                        "learning_need_id": need_id,
                        "requirement_id": "r1",
                        "skill_names": ["SQL"],
                        "alternative_group_id": None,
                        "alternative_logic": None,
                        "evidence_status": "not_found",
                        "reason": "Menunggu keputusan pengguna.",
                        "confirmation_state": "pending",
                    }
                ],
                "limitations": [],
            },
        },
    )
    with TestClient(app) as client:
        stale = client.post(
            f"/api/v1/sessions/{session.session_id}/recommendations",
            json={
                "analysis_revision": 2,
                "learning_need_decisions": [
                    {
                        "learning_need_id": need_id,
                        "decision": "willing_to_learn",
                        "mastered_skill_name": None,
                    }
                ],
                "preferences": {},
            },
            headers={"If-Match": ready.etag},
        )
        assert stale.status_code == 422
        assert stale.json()["error"]["code"] == "invalid_learning_need"
        assert app.state.analysis_sessions.peek(session.session_id).revision == ready.revision

        empty = client.post(
            f"/api/v1/sessions/{session.session_id}/recommendations",
            json={
                "analysis_revision": 1,
                "learning_need_decisions": [
                    {
                        "learning_need_id": need_id,
                        "decision": "willing_to_learn",
                        "mastered_skill_name": None,
                    }
                ],
                "preferences": {},
            },
            headers={"If-Match": ready.etag},
        )
        assert empty.status_code == 200
        assert empty.json()["state"] == "catalog_unavailable"
        assert empty.json()["courses"] == []

        not_selected = client.post(
            f"/api/v1/sessions/{session.session_id}/recommendations",
            json={
                "analysis_revision": 1,
                "learning_need_decisions": [
                    {
                        "learning_need_id": need_id,
                        "decision": "not_selected",
                        "mastered_skill_name": None,
                    }
                ],
                "preferences": {},
            },
            headers={"If-Match": empty.headers["etag"]},
        )
        assert not_selected.status_code == 200
        assert not_selected.json()["state"] == "no_learning_selected"

        mastered = client.post(
            f"/api/v1/sessions/{session.session_id}/recommendations",
            json={
                "analysis_revision": 1,
                "learning_need_decisions": [
                    {
                        "learning_need_id": need_id,
                        "decision": "already_mastered",
                        "mastered_skill_name": None,
                    }
                ],
                "preferences": {},
            },
            headers={"If-Match": not_selected.headers["etag"]},
        )
        assert mastered.status_code == 200
        persisted = app.state.analysis_sessions.peek(session.session_id)
        assert persisted.analysis["development_priorities"][0]["action"] == "improve_cv"
        assert "SQL" in persisted.analysis["development_priorities"][0]["rationale"]
