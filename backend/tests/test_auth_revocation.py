from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def test_internal_session_revocation_requires_shared_secret():
    app = create_app(Settings(_env_file=None))
    app.state.internal_service_secret = "synthetic-shared-secret"
    client = TestClient(app)

    response = client.post(
        "/internal/auth/sessions/revoke",
        json={"sessionId": "session-456"},
        headers={"X-FixKarier-Internal-Secret": "wrong-secret"},
    )

    assert response.status_code == 401
    assert app.state.revocation_registry.is_revoked("user-123", "session-456") is False


def test_internal_user_revocation_fences_all_sessions_for_user():
    app = create_app(Settings(_env_file=None))
    app.state.internal_service_secret = "synthetic-shared-secret"
    client = TestClient(app)

    response = client.post(
        "/internal/auth/users/revoke",
        json={"userId": "user-123"},
        headers={"X-FixKarier-Internal-Secret": "synthetic-shared-secret"},
    )

    assert response.status_code == 200
    assert app.state.revocation_registry.is_revoked("user-123", "session-a") is True
    assert app.state.revocation_registry.is_revoked("user-456", "session-a") is False
