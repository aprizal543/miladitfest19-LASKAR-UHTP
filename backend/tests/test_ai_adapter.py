import asyncio

import pytest

from app.ai.gemini import GeminiAdapter, ProviderError, ProviderReply


def test_adapter_returns_json_and_keeps_only_sanitized_diagnostic():
    async def fake_request(_prompt, _schema, _model):
        return ProviderReply('{"facts":[]}', input_tokens=12, output_tokens=4)

    adapter = GeminiAdapter(transport=fake_request)
    result = asyncio.run(adapter.generate("cv_extraction", "synthetic-secret-CV", {}))
    assert result == '{"facts":[]}'
    assert adapter.last_diagnostic.task == "cv_extraction"
    assert adapter.last_diagnostic.input_tokens == 12
    assert "synthetic-secret-CV" not in repr(adapter.last_diagnostic)
    assert "facts" not in repr(adapter.last_diagnostic)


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
