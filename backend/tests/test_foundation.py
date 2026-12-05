import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def client():
    settings = Settings(frontend_origin="http://localhost:5173", _env_file=None)
    with TestClient(create_app(settings)) as test_client:
        yield test_client


def test_health_contract(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert response.headers["cache-control"] == "no-store"


def test_missing_route_uses_contract_error(client):
    response = client.get("/missing")
    assert response.status_code == 404
    assert response.json() == {
        "error": {
            "code": "not_found",
            "message": "Halaman tidak ditemukan.",
            "request_id": response.headers["x-request-id"],
            "retryable": False,
            "details": {},
        }
    }


def test_cors_allows_only_configured_frontend(client):
    allowed = client.options(
        "/health",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"},
    )
    denied = client.options(
        "/health",
        headers={"Origin": "https://other.example", "Access-Control-Request-Method": "GET"},
    )
    assert allowed.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in denied.headers


@pytest.mark.parametrize("origin", ["*", "", "http://localhost:5173/path"])
def test_invalid_frontend_origin_is_rejected(origin):
    with pytest.raises(ValidationError):
        Settings(frontend_origin=origin, _env_file=None)
