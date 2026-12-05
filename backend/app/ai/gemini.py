"""Single-call Gemini adapter with injectable transport and sanitized diagnostics."""

import asyncio
import hashlib
import json
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, replace
from time import perf_counter

from google import genai
from google.genai import types

from app.core.config import Settings


class ProviderError(RuntimeError):
    def __init__(self, code: str):
        self.code = code
        super().__init__(code)


@dataclass(frozen=True)
class ProviderReply:
    text: str
    input_tokens: int | None = None
    output_tokens: int | None = None


@dataclass(frozen=True)
class Diagnostic:
    task: str
    model: str
    schema_fingerprint: str
    outcome: str
    latency_ms: int
    input_tokens: int | None
    output_tokens: int | None
    json_parse: str = "not_run"
    domain_validation: str = "not_run"
    field_errors: tuple[tuple[str, str], ...] = ()
    evidence_validation: str = "not_run"
    semantic_validation: str = "not_run"

    @property
    def provider_outcome(self) -> str:
        return self.outcome


async def _sdk_request(prompt: str, schema: dict, model: str) -> ProviderReply:
    configured_key = Settings().gemini_api_key
    if not configured_key:
        raise ProviderError("missing_configuration")
    client = genai.Client(
        api_key=configured_key.get_secret_value(),
        http_options=types.HttpOptions(
            timeout=30_000, retry_options=types.HttpRetryOptions(attempts=1)
        ),
    )
    try:
        response = await client.aio.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=schema,
                temperature=0,
            ),
        )
        usage = response.usage_metadata
        return ProviderReply(
            text=response.text or "",
            input_tokens=getattr(usage, "prompt_token_count", None),
            output_tokens=getattr(usage, "candidates_token_count", None),
        )
    finally:
        await client.aio.aclose()


def _classify(exc: Exception) -> str:
    if isinstance(exc, ProviderError):
        return exc.code
    status = getattr(exc, "code", getattr(exc, "status_code", None))
    return {
        400: "invalid_request",
        401: "unauthorized",
        403: "forbidden",
        429: "rate_limited",
        503: "unavailable",
    }.get(status, "provider_failure")


class GeminiAdapter:
    def __init__(
        self,
        *,
        model: str = "gemini-3.5-flash-lite",
        transport: Callable[[str, dict, str], Awaitable[ProviderReply]] | None = None,
        timeout_seconds: float = 30.0,
        allow_live: bool = False,
    ):
        self.model = model
        self.transport = transport or _sdk_request
        self.timeout_seconds = timeout_seconds
        self.allow_live = allow_live
        self.last_diagnostic: Diagnostic | None = None

    async def generate(self, task: str, prompt: str, schema: dict) -> str:
        if self.transport is _sdk_request and not self.allow_live:
            raise ProviderError("live_not_authorized")
        started = perf_counter()
        fingerprint = hashlib.sha256(
            json.dumps(schema, sort_keys=True, separators=(",", ":")).encode()
        ).hexdigest()[:16]
        try:
            reply = await asyncio.wait_for(
                self.transport(prompt, schema, self.model), timeout=self.timeout_seconds
            )
        except TimeoutError as exc:
            self.last_diagnostic = Diagnostic(
                task,
                self.model,
                fingerprint,
                "timeout",
                int((perf_counter() - started) * 1000),
                None,
                None,
            )
            raise ProviderError("timeout") from exc
        except Exception as exc:
            code = _classify(exc)
            self.last_diagnostic = Diagnostic(
                task,
                self.model,
                fingerprint,
                code,
                int((perf_counter() - started) * 1000),
                None,
                None,
            )
            raise ProviderError(code) from exc
        self.last_diagnostic = Diagnostic(
            task,
            self.model,
            fingerprint,
            "ok",
            int((perf_counter() - started) * 1000),
            reply.input_tokens,
            reply.output_tokens,
        )
        return reply.text

    def record_validation(
        self,
        *,
        task: str,
        json_parse: str,
        domain_validation: str,
        field_errors: tuple[tuple[str, str], ...] = (),
        evidence_validation: str = "not_run",
        semantic_validation: str = "not_run",
    ) -> None:
        """Attach sanitized post-provider validation outcomes to the latest request."""
        if self.last_diagnostic is None or self.last_diagnostic.task != task:
            return
        safe_paths = tuple((path[:120], kind[:80]) for path, kind in field_errors[:20])
        self.last_diagnostic = replace(
            self.last_diagnostic,
            json_parse=json_parse,
            domain_validation=domain_validation,
            field_errors=safe_paths,
            evidence_validation=evidence_validation,
            semantic_validation=semantic_validation,
        )
