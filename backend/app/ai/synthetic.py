"""Mode AI sintetis lokal: hanya teks fixture sintetis yang boleh diteruskan ke Gemini."""

import json
from pathlib import Path

from app.ai.gemini import ProviderError
from app.parsers.documents import parse_cv, parse_job_description

FIXTURES = Path(__file__).parents[2] / "tests" / "fixtures" / "synthetic"
CV_FIXTURES = ("cv-sintetis.docx", "cv-sintetis-kompleks.docx")
# Judul posisi diketik bebas di UI dan ikut ke prompt, jadi ikut dibatasi.
TARGET_TITLES = ("Analis Data Junior", "Junior Data Analyst", "Data Analyst")


def _normalize(value: str) -> str:
    return " ".join(value.split())


def synthetic_allowlist() -> frozenset[str]:
    """Teks blok dari parser yang sama dengan route, supaya identik dengan isi prompt."""
    jd = (FIXTURES / "jd-sintetis.txt").read_text(encoding="utf-8")
    cv_blocks = tuple(
        block
        for filename in CV_FIXTURES
        for block in parse_cv(filename, (FIXTURES / filename).read_bytes()).evidence
    )
    blocks = cv_blocks + parse_job_description(jd).evidence
    return frozenset(_normalize(block.text) for block in blocks) | frozenset(TARGET_TITLES)


class SyntheticOnlyAdapter:
    """Menolak prompt yang memuat teks sumber atau judul posisi di luar allowlist."""

    def __init__(self, inner, allowlist: frozenset[str]):
        self.inner = inner
        self.allowlist = allowlist

    @property
    def last_diagnostic(self):
        return self.inner.last_diagnostic

    def record_validation(self, **kwargs) -> None:
        self.inner.record_validation(**kwargs)

    async def generate(self, task: str, prompt: str, schema: dict) -> str:
        # tasks.py selalu menaruh data sebagai JSON {"source": [...], ...} di akhir prompt.
        start = prompt.find('{"source"')
        try:
            payload = json.loads(prompt[start:]) if start >= 0 else {}
            texts = [item["text"] for item in payload["source"]]
            title = (payload.get("context") or {}).get("target_title")
        except (ValueError, KeyError, TypeError, AttributeError):
            raise ProviderError("synthetic_only") from None
        if title is not None:
            texts.append(title)
        if not texts or any(
            not isinstance(text, str) or _normalize(text) not in self.allowlist for text in texts
        ):
            raise ProviderError("synthetic_only")
        return await self.inner.generate(task, prompt, schema)
