"""Single-call Gemini adapter with injectable transport and sanitized diagnostics."""

import asyncio
import copy
import hashlib
import json
import logging
import re
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, replace
from importlib.metadata import version
from time import perf_counter

from google import genai
from google.genai import types

from app.core.config import Settings

logger = logging.getLogger(__name__)
SDK_VERSION = version("google-genai")
# Hanya nama keyword schema ini yang boleh muncul di provider_reason.
_SCHEMA_KEYWORDS = frozenset(
    "additional_properties additionalProperties max_items maxItems min_items minItems "
    "property_ordering propertyOrdering any_of anyOf ref $ref defs $defs format pattern "
    "const default title nullable minimum maximum min_length max_length".split()
)
_STATUS_REASON = {
    400: "invalid_argument",
    401: "unauthenticated",
    403: "permission_denied",
    429: "rate_limited",
    503: "unavailable",
}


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
    sdk_version: str = SDK_VERSION
    schema_size: int = 0
    schema_depth: int = 0
    http_status: int | None = None
    provider_reason: str = ""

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
                # SDK menambah property_ordering langsung ke dict; kirim salinan.
                response_schema=copy.deepcopy(schema),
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


def _status(exc: Exception) -> int | None:
    status = getattr(exc, "code", getattr(exc, "status_code", None))
    return status if isinstance(status, int) else None


def _reason(exc: Exception, status: int | None) -> str:
    unknown = re.findall(r'Unknown name "([^"]{1,40})"', str(getattr(exc, "message", "")))
    allowed = [name for name in dict.fromkeys(unknown) if name in _SCHEMA_KEYWORDS][:5]
    if allowed:
        return "unknown_schema_field:" + ",".join(allowed)
    return _STATUS_REASON.get(status, "provider_failure")


def _depth(node) -> int:
    if isinstance(node, dict):
        node = list(node.values())
    if not isinstance(node, list):
        return 0
    return 1 + max(map(_depth, node), default=0)


def _classify(exc: Exception) -> str:
    if isinstance(exc, ProviderError):
        return exc.code
    status = _status(exc)
    if status is None and isinstance(exc, ValueError | TypeError):
        return "sdk_validation"  # termasuk pydantic.ValidationError (subclass ValueError)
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
        encoded = json.dumps(schema, sort_keys=True, separators=(",", ":")).encode()
        fingerprint = hashlib.sha256(encoded).hexdigest()[:16]
        shape = {"schema_size": len(encoded), "schema_depth": _depth(schema)}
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
                **shape,
            )
            logger.warning("Gemini gagal: %s", self.last_diagnostic)
            raise ProviderError("timeout") from exc
        except Exception as exc:
            code = _classify(exc)
            status = _status(exc)
            self.last_diagnostic = Diagnostic(
                task,
                self.model,
                fingerprint,
                code,
                int((perf_counter() - started) * 1000),
                None,
                None,
                http_status=status,
                provider_reason=_reason(exc, status),
                **shape,
            )
            logger.warning("Gemini gagal: %s", self.last_diagnostic)
            raise ProviderError(code) from exc
        self.last_diagnostic = Diagnostic(
            task,
            self.model,
            fingerprint,
            "ok",
            int((perf_counter() - started) * 1000),
            reply.input_tokens,
            reply.output_tokens,
            **shape,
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
