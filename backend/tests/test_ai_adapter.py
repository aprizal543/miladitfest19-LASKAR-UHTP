import asyncio

import pytest

from app.ai.gemini import GeminiAdapter, ProviderError, ProviderReply
from app.ai.tasks import AIValidationError, extract_cv
from app.parsers.documents import EvidenceBlock


def test_adapter_returns_json_and_keeps_only_sanitized_diagnostic():
    async def fake_request(_prompt, _schema, _model):
        return ProviderReply('{"facts":[]}', input_tokens=12, output_tokens=4)

    adapter = GeminiAdapter(transport=fake_request)
    result = asyncio.run(adapter.generate("cv_extraction", "synthetic-secret-CV", {}))
    assert result == '{"facts":[]}'
    assert adapter.last_diagnostic.task == "cv_extraction"
    assert adapter.last_diagnostic.input_tokens == 12
    assert adapter.last_diagnostic.schema_fingerprint
    assert "synthetic-secret-CV" not in repr(adapter.last_diagnostic)
    assert "facts" not in repr(adapter.last_diagnostic)


def test_diagnostic_retains_provider_metrics_and_sanitized_domain_error():
    async def fake_request(_prompt, _schema, _model):
        return ProviderReply(
            '{"facts":[{"category":"bad-category","value":"synthetic private value",'
            '"evidence_id":"cv-1","quote":"synthetic private value"}]}',
            input_tokens=34,
            output_tokens=22,
        )

    adapter = GeminiAdapter(transport=fake_request)
    blocks = [EvidenceBlock("cv-1", "cv", "synthetic private value", paragraph=1)]
    with pytest.raises(AIValidationError):
        asyncio.run(extract_cv(adapter, blocks))

    diagnostic = adapter.last_diagnostic
    assert diagnostic.provider_outcome == "ok"
    assert diagnostic.json_parse == "valid"
    assert diagnostic.domain_validation == "invalid"
    assert diagnostic.field_errors
    assert diagnostic.input_tokens == 34
    assert diagnostic.output_tokens == 22
    assert "synthetic private value" not in repr(diagnostic)
    assert "bad-category" not in repr(diagnostic)


def test_live_provider_requires_explicit_enablement():
    with pytest.raises(ProviderError, match="live_not_authorized"):
        asyncio.run(GeminiAdapter().generate("cv_extraction", "synthetic", {}))


def test_adapter_timeout_is_classified_without_retry():
    calls = 0

    async def slow(_prompt, _schema, _model):
        nonlocal calls
        calls += 1
        await asyncio.sleep(0.05)
        return ProviderReply("{}")

    adapter = GeminiAdapter(transport=slow, timeout_seconds=0.001)
    with pytest.raises(ProviderError, match="timeout"):
        asyncio.run(adapter.generate("job_extraction", "synthetic", {}))
    assert calls == 1


@pytest.mark.parametrize(
    ("status", "expected"),
    [(400, "invalid_request"), (429, "rate_limited"), (503, "unavailable"), (401, "unauthorized")],
)
def test_provider_status_classification(status, expected):
    class FakeFailure(Exception):
        code = status

    async def failing(_prompt, _schema, _model):
        raise FakeFailure("unsafe provider body")

    with pytest.raises(ProviderError, match=expected) as error:
        asyncio.run(GeminiAdapter(transport=failing).generate("cv_extraction", "synthetic", {}))
    assert "unsafe provider body" not in str(error.value)


def test_sdk_request_does_not_mutate_module_schema(monkeypatch):
    import copy
    from types import SimpleNamespace

    import httpx
    from google.genai import _api_client
    from pydantic import SecretStr

    from app.ai import gemini
    from app.ai.tasks import CV_SCHEMA

    async def intercept(self, request, **kwargs):
        raise RuntimeError("intercepted")

    monkeypatch.setattr(_api_client, "has_aiohttp", False)
    monkeypatch.setattr(httpx.AsyncClient, "send", intercept)
    monkeypatch.setattr(
        gemini, "Settings", lambda: SimpleNamespace(gemini_api_key=SecretStr("offline-dummy"))
    )
    before = copy.deepcopy(CV_SCHEMA)
    with pytest.raises(RuntimeError, match="intercepted"):
        asyncio.run(gemini._sdk_request("synthetic", CV_SCHEMA, "gemini-3.5-flash-lite"))
    assert CV_SCHEMA == before


def _fail_with(exc):
    async def failing(_prompt, _schema, _model):
        raise exc

    adapter = GeminiAdapter(transport=failing)
    with pytest.raises(ProviderError) as error:
        asyncio.run(adapter.generate("cv_extraction", "synthetic-secret-CV", {"a": [{"b": 1}]}))
    return adapter.last_diagnostic, error.value


class _FakeClientError(Exception):
    def __init__(self, code, message):
        self.code = code
        self.message = message
        super().__init__(f"{code}. {message}")


def test_unknown_schema_field_is_reported_from_allowlist():
    message = (
        'Invalid JSON payload received. Unknown name "additional_properties" '
        "at 'generation_config.response_schema': Cannot find field."
    )
    diagnostic, _ = _fail_with(_FakeClientError(400, message))
    assert diagnostic.http_status == 400
    assert diagnostic.provider_reason == "unknown_schema_field:additional_properties"
    assert "Cannot find field" not in repr(diagnostic)


def test_unknown_name_outside_allowlist_is_not_leaked():
    diagnostic, error = _fail_with(_FakeClientError(400, 'Unknown name "rahasia_pengguna" at x'))
    assert diagnostic.provider_reason == "invalid_argument"
    assert "rahasia_pengguna" not in repr(diagnostic) + str(error)


def test_local_sdk_validation_error_is_distinguished():
    diagnostic, error = _fail_with(ValueError("bad local schema"))
    assert error.code == "sdk_validation"
    assert diagnostic.outcome == "sdk_validation"
    assert diagnostic.http_status is None


def test_diagnostic_records_schema_size_depth_and_sdk_version():
    diagnostic, _ = _fail_with(_FakeClientError(429, "quota"))
    assert diagnostic.schema_size == len(b'{"a":[{"b":1}]}')
    assert diagnostic.schema_depth == 3
    assert diagnostic.sdk_version
    assert diagnostic.provider_reason == "rate_limited"
    assert "synthetic-secret-CV" not in repr(diagnostic)
