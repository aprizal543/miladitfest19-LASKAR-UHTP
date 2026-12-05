import asyncio

from fastapi.testclient import TestClient

from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.config import Settings
from app.core.request_body_limit import RequestBodyLimitMiddleware
from app.main import create_app


def test_body_limit_rejects_content_length_before_fastapi_parses_request():
    app = create_app(Settings(_env_file=None))
    body = b"x" * (1024 * 1024 + 1)

    with TestClient(app) as client:
        response = client.post(
            "/api/v1/sessions",
            content=body,
            headers={
                "Content-Type": "application/json",
                "Origin": "http://localhost:5173",
            },
        )

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "invalid_request"
    assert response.headers["cache-control"] == "no-store"
    assert response.headers.get("x-request-id")
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_body_limit_rejects_chunked_request_without_content_length():
    app = create_app(Settings(_env_file=None))
    chunks = (b"x" * 600_000 for _ in range(2))

    with TestClient(app) as client:
        response = client.post(
            "/api/v1/sessions",
            content=chunks,
            headers={"Content-Type": "application/json"},
        )

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "invalid_request"


def test_body_limit_rejects_oversized_multipart_with_contract_envelope():
    app = create_app(Settings(_env_file=None))
    body = b"x" * (10 * 1024 * 1024 + 64 * 1024 + 1)

    with TestClient(app) as client:
        response = client.put(
            "/api/v1/sessions/00000000-0000-0000-0000-000000000001/cv",
            content=body,
            headers={"Content-Type": "multipart/form-data; boundary=synthetic"},
        )

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"
    assert response.json()["error"]["request_id"] == response.headers["x-request-id"]


def test_body_limit_counts_streamed_chunks_without_content_length():
    async def scenario():
        incoming = iter(
            [
                {"type": "http.request", "body": b"1234", "more_body": True},
                {"type": "http.request", "body": b"5", "more_body": False},
            ]
        )
        forwarded = []
        outgoing = []

        async def receive():
            return next(incoming)

        async def downstream(scope, limited_receive, send):
            while True:
                message = await limited_receive()
                forwarded.append(message)
                if not message.get("more_body", False):
                    break
            await send({"type": "http.response.start", "status": 200, "headers": []})
            await send({"type": "http.response.body", "body": b"ok"})

        async def send(message):
            outgoing.append(message)

        app = RequestBodyLimitMiddleware(downstream, json_max_bytes=4, multipart_max_bytes=8)
        await app(
            {
                "type": "http",
                "method": "POST",
                "path": "/api/v1/sessions",
                "headers": [(b"content-type", b"application/json")],
            },
            receive,
            send,
        )
        return forwarded, outgoing

    forwarded, outgoing = asyncio.run(scenario())
    assert forwarded == []
    assert outgoing[0]["status"] == 413


def test_body_limit_bounds_concurrent_body_reads_and_returns_retry_after():
    async def scenario():
        reading = asyncio.Event()
        release = asyncio.Event()
        first_responses = []
        second_responses = []

        async def first_receive():
            reading.set()
            await release.wait()
            return {"type": "http.request", "body": b"", "more_body": False}

        async def unused_receive():
            raise AssertionError("rejected request body should not be read")

        async def downstream(scope, receive, send):
            await receive()
            await send({"type": "http.response.start", "status": 204, "headers": []})
            await send({"type": "http.response.body", "body": b""})

        async def first_send(message):
            first_responses.append(message)

        async def second_send(message):
            second_responses.append(message)

        middleware = RequestBodyLimitMiddleware(downstream, max_concurrent_bodies=1)
        scope = {
            "type": "http",
            "method": "POST",
            "path": "/api/v1/sessions",
            "headers": [],
        }
        first = asyncio.create_task(middleware(scope, first_receive, first_send))
        await reading.wait()
        await middleware(scope, unused_receive, second_send)
        release.set()
        await first
        return first_responses, second_responses

    first_responses, second_responses = asyncio.run(scenario())
    assert first_responses[0]["status"] == 204
    assert second_responses[0]["status"] == 429
    assert (b"retry-after", b"1") in second_responses[0]["headers"]


def test_cv_file_over_ten_mib_is_rejected_by_document_limit():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="synthetic-user", session_id="synthetic-auth-session"
    )
    app.state.ai_processing_policy_verified = True
    content = b"%PDF-1.4\n" + b"x" * (10 * 1024 * 1024)

    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        response = client.put(
            f"/api/v1/sessions/{created.json()['session_id']}/cv",
            data={"consent": "true"},
            files={"file": ("synthetic.pdf", content, "application/pdf")},
            headers={"If-Match": created.headers["etag"]},
        )

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"


def test_malformed_multipart_returns_safe_contract_error():
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="synthetic-user", session_id="synthetic-auth-session"
    )

    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        response = client.put(
            f"/api/v1/sessions/{created.json()['session_id']}/cv",
            content=b"not a multipart document",
            headers={
                "If-Match": created.headers["etag"],
                "Content-Type": "multipart/form-data; boundary=synthetic",
            },
        )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_request"
    assert "synthetic" not in response.text


def test_consent_denial_does_not_call_document_parser_or_ai(monkeypatch):
    app = create_app(Settings(_env_file=None))
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="synthetic-user", session_id="synthetic-auth-session"
    )

    def forbidden_call(*_args, **_kwargs):
        raise AssertionError("document parser and AI must not run without consent")

    monkeypatch.setattr("app.api.cv.parse_cv", forbidden_call)
    monkeypatch.setattr("app.api.cv.extract_cv", forbidden_call)

    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        response = client.put(
            f"/api/v1/sessions/{created.json()['session_id']}/cv",
            data={"consent": "false"},
            files={"file": ("synthetic.pdf", b"synthetic", "application/pdf")},
            headers={"If-Match": created.headers["etag"]},
        )

    assert response.status_code == 403
    assert response.json()["error"]["code"] == "consent_denied"
