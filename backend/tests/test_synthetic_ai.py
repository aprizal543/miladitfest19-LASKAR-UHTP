import asyncio
import json
import time
from io import BytesIO
from pathlib import Path

import pytest
from docx import Document
from fastapi.testclient import TestClient

from app.ai.gemini import GeminiAdapter, ProviderError, ProviderReply
from app.ai.synthetic import SyntheticOnlyAdapter, synthetic_allowlist
from app.ai.tasks import extract_cv, extract_job
from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.config import Settings
from app.main import create_app
from app.parsers.documents import EvidenceBlock, parse_cv

FIXTURES = Path(__file__).parent / "fixtures" / "synthetic"
CV_FILE = FIXTURES / "cv-sintetis.docx"
JD_TEXT = (FIXTURES / "jd-sintetis.txt").read_text(encoding="utf-8")
DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
REPLIES = {
    "facts": {
        "facts": [
            {"category": "skill", "value": "Python", "evidence_id": "cv-b4", "quote": "Python"}
        ]
    },
    "requirements": {
        "requirements": [
            {
                "label": "Python",
                "importance": "required",
                "group_id": "",
                "group_logic": "NONE",
                "evidence_id": "jd-b1",
                "quote": "Wajib menguasai Python untuk analisis data.",
            }
        ]
    },
    "links": {
        "links": [
            {
                "requirement_id": "r1",
                "fact_id": "f1",
                "evidence_id": "cv-b4",
                "quote": "Python",
                "suggestion": "Jelaskan proyek Python",
            }
        ]
    },
}


class FakeTransport:
    def __init__(self):
        self.calls = 0

    async def __call__(self, prompt: str, schema: dict, model: str) -> ProviderReply:
        self.calls += 1
        (name,) = schema["properties"]
        return ProviderReply(json.dumps(REPLIES[name]))


def _settings(**values) -> Settings:
    defaults = {"DATABASE_TARGET": "development", "frontend_origin": "http://localhost:5173"}
    return Settings(_env_file=None, local_synthetic_ai=True, **{**defaults, **values})


def _guard() -> tuple[SyntheticOnlyAdapter, FakeTransport]:
    transport = FakeTransport()
    guard = SyntheticOnlyAdapter(GeminiAdapter(transport=transport), synthetic_allowlist())
    return guard, transport


def _fixture_blocks() -> list[EvidenceBlock]:
    return list(parse_cv(CV_FILE.name, CV_FILE.read_bytes()).evidence)


def test_flag_off_keeps_ai_gate_closed():
    settings = Settings(_env_file=None)
    app = create_app(settings)

    assert settings.local_synthetic_ai is False
    assert app.state.ai_processing_policy_verified is False
    assert app.state.ai_adapter is None


@pytest.mark.parametrize(
    "values",
    [
        {"DATABASE_TARGET": "testing"},
        {"DATABASE_TARGET": None},
        {"frontend_origin": "https://localhost:5173"},
        {"frontend_origin": "http://fixkarier.example:5173"},
        {"frontend_origin": "http://localhost"},
    ],
)
def test_flag_on_refuses_start_outside_local_development(values):
    with pytest.raises(RuntimeError, match="FIXKARIER_LOCAL_SYNTHETIC_AI"):
        create_app(_settings(**values))


def test_guard_rejects_non_fixture_text_without_calling_provider():
    guard, transport = _guard()
    blocks = _fixture_blocks() + [EvidenceBlock("cv-b8", "cv", "Teks CV di luar fixture")]

    with pytest.raises(ProviderError) as cv_error:
        asyncio.run(extract_cv(guard, blocks))
    jd_blocks = [EvidenceBlock("jd-b1", "jd", "Wajib menguasai SQL.")]
    with pytest.raises(ProviderError) as title_error:
        asyncio.run(extract_job(guard, jd_blocks, target_title="Judul bebas pengguna"))

    assert cv_error.value.code == title_error.value.code == "synthetic_only"
    assert transport.calls == 0


def test_guard_forwards_fixture_prompts_and_diagnostics():
    guard, transport = _guard()
    jd_blocks = [
        EvidenceBlock(f"jd-b{index}", "jd", line)
        for index, line in enumerate(JD_TEXT.splitlines(), 1)
    ]

    facts = asyncio.run(extract_cv(guard, _fixture_blocks()))
    requirements = asyncio.run(extract_job(guard, jd_blocks, target_title="Analis Data Junior"))

    assert [fact.value for fact in facts] == ["Python"]
    assert [item.label for item in requirements] == ["Python"]
    assert transport.calls == 2
    assert guard.last_diagnostic.task == "job_extraction"
    assert guard.last_diagnostic.evidence_validation == "valid"


def _other_docx() -> bytes:
    document = Document()
    document.add_paragraph("Skills: Python")
    target = BytesIO()
    document.save(target)
    return target.getvalue()


def test_local_synthetic_mode_runs_fixture_flow_through_real_routes():
    app = create_app(_settings())
    transport = FakeTransport()
    app.state.ai_adapter.inner.transport = transport
    app.state.canonical_skills = ["Python"]
    app.dependency_overrides[require_authenticated_user] = lambda: AuthenticatedPrincipal(
        user_id="user-a", session_id="auth-a"
    )
    with TestClient(app) as client:
        created = client.post("/api/v1/sessions")
        session_id = created.json()["session_id"]
        rejected = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            data={"consent": "true"},
            files={"file": ("lain.docx", _other_docx(), DOCX)},
            headers={"If-Match": created.headers["etag"]},
        )
        assert rejected.status_code == 503
        assert rejected.json()["error"]["code"] == "ai_unavailable"
        assert transport.calls == 0

        uploaded = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            data={"consent": "true"},
            files={"file": (CV_FILE.name, CV_FILE.read_bytes(), DOCX)},
            headers={"If-Match": created.headers["etag"]},
        )
        assert uploaded.status_code == 200, uploaded.text
        profile = uploaded.json()["cv_profile"]
        profile["facts"][0]["confirmation"] = "confirmed"
        confirmed = client.put(
            f"/api/v1/sessions/{session_id}/cv",
            json={"confirmed_profile": profile, "removed_fact_ids": []},
            headers={"If-Match": uploaded.headers["etag"]},
        )
        assert confirmed.status_code == 200, confirmed.text
        accepted = client.post(
            f"/api/v1/sessions/{session_id}/analysis",
            json={"target_title": "Analis Data Junior", "job_description": JD_TEXT.strip()},
            headers={"If-Match": confirmed.headers["etag"]},
        )
        assert accepted.status_code == 202, accepted.text
        for _ in range(50):
            view = client.get(f"/api/v1/sessions/{session_id}")
            if view.json()["state"] != "analysis_processing":
                break
            time.sleep(0.02)
        assert view.json()["state"] == "analysis_ready"
        assert transport.calls == 3


def test_ai_live_flag_opens_gate_for_all_input_without_guard():
    app = create_app(Settings(_env_file=None, ai_live=True))
    assert app.state.ai_processing_policy_verified is True
    assert isinstance(app.state.ai_adapter, GeminiAdapter)
    assert app.state.ai_adapter.allow_live is True


def test_disable_limits_flag_skips_rate_limits_and_raises_capacity():
    from types import SimpleNamespace

    from app.core.rate_limit import enforce_user_rate_limit

    app = create_app(Settings(_env_file=None, disable_limits=True))
    request = SimpleNamespace(app=app)
    for _ in range(20):
        enforce_user_rate_limit(request, "user-a", "cv-update", limit=1, window_seconds=3600)
    assert app.state.ai_capacity.max_inflight == 1000
