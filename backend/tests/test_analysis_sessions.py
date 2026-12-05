from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.config import Settings
from app.main import create_app
from app.services.sessions import (
    AnalysisSessionStore,
    SessionNotFound,
    StaleSessionETag,
)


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
    first = store.mutate(created.session_id, "user-a", "auth-a", created.etag, state="awaiting_cv")

    with pytest.raises(StaleSessionETag):
        store.mutate(created.session_id, "user-a", "auth-a", created.etag, state="cv_processing")
    assert store.peek(created.session_id).etag == first.etag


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
