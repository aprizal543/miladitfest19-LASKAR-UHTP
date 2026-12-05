"""Temporary CV upload and user confirmation operations."""

from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from starlette.datastructures import UploadFile

from app.ai.gemini import GeminiAdapter, ProviderError
from app.ai.tasks import AIValidationError, Fact, extract_cv
from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.rate_limit import enforce_user_rate_limit
from app.parsers.documents import DocumentError, EvidenceBlock, parse_cv
from app.services.sessions import InvalidSessionTransition, SessionNotFound, StaleSessionETag

router = APIRouter()
Principal = Annotated[AuthenticatedPrincipal, Depends(require_authenticated_user)]


class StrictDTO(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class CvFactDTO(StrictDTO):
    fact_id: str = Field(min_length=1)
    category: Literal["education", "experience", "project", "skill", "certification", "other"]
    text: str = Field(min_length=1)
    confirmation: Literal["confirmed", "user_provided", "needs_confirmation"]
    evidence_refs: list[str]


class EvidenceBlockDTO(StrictDTO):
    evidence_id: str = Field(min_length=1)
    source_type: Literal["cv", "job_description"]
    quote: str
    location: str | None = None


class CvProfileDTO(StrictDTO):
    facts: list[CvFactDTO]
    evidence_blocks: list[EvidenceBlockDTO]


class CvConfirmationDTO(StrictDTO):
    confirmed_profile: CvProfileDTO
    removed_fact_ids: list[str] = Field(default_factory=list)


def _error(status: int, code: str) -> HTTPException:
    return HTTPException(status_code=status, detail={"code": code})


def _evidence_payload(block: EvidenceBlock) -> dict:
    location = (
        f"halaman {block.page}"
        if block.page
        else (f"paragraf {block.paragraph}" if block.paragraph else None)
    )
    return {
        "evidence_id": block.evidence_id,
        "source_type": "cv",
        "location": location,
        "quote": block.text,
    }


def _profile(facts: tuple[Fact, ...], blocks: tuple[EvidenceBlock, ...]) -> dict:
    return {
        "facts": [
            {
                "fact_id": item.fact_id,
                "category": item.category,
                "text": item.value,
                "confirmation": "needs_confirmation",
                "evidence_refs": [item.evidence_id],
            }
            for item in facts
        ],
        "evidence_blocks": [_evidence_payload(block) for block in blocks],
    }


@router.put("/api/v1/sessions/{session_id}/cv", operation_id="updateSessionCv")
async def update_cv(
    session_id: UUID,
    request: Request,
    principal: Principal,
    response: Response,
    if_match: Annotated[str, Header(alias="If-Match", pattern=r'^"[^\"]+"$')],
) -> dict:
    enforce_user_rate_limit(request, principal.user_id, "cv-update", limit=10, window_seconds=3600)
    store = request.app.state.analysis_sessions
    try:
        current = store.check_etag(session_id, principal.user_id, principal.session_id, if_match)
    except SessionNotFound:
        raise _error(404, "session_not_found") from None
    except StaleSessionETag as exc:
        raise HTTPException(
            status_code=412,
            detail={"code": "revision_conflict", "revision": exc.revision},
            headers={"ETag": exc.current_etag},
        ) from exc

    content_type = request.headers.get("content-type", "").split(";", 1)[0].lower()
    if content_type == "multipart/form-data":
        try:
            form = await request.form()
        except Exception as exc:
            raise _error(422, "invalid_request") from exc
        try:
            consent_value = form.get("consent")
            if consent_value is None:
                raise _error(422, "consent_required")
            if str(consent_value).lower() not in {"true", "false"}:
                raise _error(422, "invalid_request")
            consent = str(consent_value).lower() == "true"
            if not consent:
                raise _error(403, "consent_denied")
            if not getattr(request.app.state, "ai_processing_policy_verified", False):
                raise _error(503, "ai_unavailable")
            upload = form.get("file")
            if not isinstance(upload, UploadFile):
                raise _error(422, "invalid_request")
            accepted_types = {
                ".pdf": "application/pdf",
                ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            }
            extension = "." + (upload.filename or "").lower().rsplit(".", 1)[-1]
            if extension not in accepted_types or upload.content_type != accepted_types[extension]:
                raise _error(415, "unsupported_document")
            data = await upload.read(10 * 1024 * 1024 + 1)
            parsed = parse_cv(upload.filename or "", data)
            adapter = getattr(request.app.state, "ai_adapter", None) or GeminiAdapter(
                allow_live=False
            )
            capacity = request.app.state.ai_capacity
            if not await capacity.try_acquire():
                raise HTTPException(
                    status_code=429,
                    detail={"code": "rate_limited"},
                    headers={"Retry-After": "5"},
                )
            try:
                extracted = await extract_cv(adapter, list(parsed.evidence))
            finally:
                await capacity.release()
            profile = _profile(extracted, parsed.evidence)
        except DocumentError as exc:
            code = {
                "upload_too_large": (413, "file_too_large"),
                "unsupported_media": (415, "unsupported_document"),
                "invalid_signature": (415, "unsupported_document"),
            }.get(exc.code, (422, "document_unreadable"))
            raise _error(*code) from exc
        except ProviderError as exc:
            code = "ai_unavailable"
            raise _error(503, code) from exc
        except AIValidationError as exc:
            raise _error(502, "ai_unavailable") from exc
        finally:
            await form.close()

        try:
            updated = store.mutate(
                session_id,
                principal.user_id,
                principal.session_id,
                if_match,
                state="awaiting_cv_confirmation",
                changes={
                    "cv_profile": profile,
                    "ai_consent": True,
                    "cv_text": None,
                    "cv_evidence": profile["evidence_blocks"],
                    "current_analysis_id": None,
                    "analysis": None,
                    "recommendations": None,
                    "job_description": None,
                    "target_title": None,
                },
            )
        except StaleSessionETag as exc:
            raise HTTPException(
                status_code=412,
                detail={"code": "revision_conflict", "revision": exc.revision},
                headers={"ETag": exc.current_etag},
            ) from exc
        except InvalidSessionTransition as exc:
            raise _error(422, "invalid_state_transition") from exc
        response.headers["ETag"] = updated.etag
        return {
            "revision": updated.revision,
            "state": updated.state,
            "cv_profile": updated.cv_profile,
            "message": "Periksa dan konfirmasi informasi CV sebelum melanjutkan.",
        }

    if content_type != "application/json":
        raise _error(415, "unsupported_document")
    try:
        payload = CvConfirmationDTO.model_validate(await request.json())
    except (ValidationError, ValueError) as exc:
        raise _error(422, "invalid_request") from exc
    if current.cv_profile is None:
        raise _error(422, "cv_not_found")
    old_profile = current.cv_profile
    old_blocks = {item["evidence_id"]: item for item in old_profile["evidence_blocks"]}
    requested_blocks = [item.model_dump() for item in payload.confirmed_profile.evidence_blocks]
    if requested_blocks != old_profile["evidence_blocks"]:
        raise _error(422, "invalid_evidence")
    old_facts = {item["fact_id"]: item for item in old_profile["facts"]}
    incoming_facts = payload.confirmed_profile.facts
    incoming_ids = [item.fact_id for item in incoming_facts]
    if len(incoming_ids) != len(set(incoming_ids)) or len(payload.removed_fact_ids) != len(
        set(payload.removed_fact_ids)
    ):
        raise _error(422, "invalid_profile")
    if any(identifier not in old_facts for identifier in payload.removed_fact_ids):
        raise _error(422, "invalid_profile")
    existing_incoming = set(incoming_ids) & set(old_facts)
    removed_ids = set(payload.removed_fact_ids)
    if existing_incoming & removed_ids or set(old_facts) != existing_incoming | removed_ids:
        raise _error(422, "invalid_profile")
    if any(ref not in old_blocks for fact in incoming_facts for ref in fact.evidence_refs):
        raise _error(422, "invalid_evidence")
    confirmed = []
    for fact in incoming_facts:
        if fact.fact_id in removed_ids:
            continue
        old = old_facts.get(fact.fact_id)
        if old is None:
            if fact.evidence_refs:
                raise _error(422, "invalid_evidence")
            identifier = f"u-{uuid4()}"
            confirmation = "user_provided"
            evidence_refs = []
        else:
            unchanged = (
                fact.text == old["text"]
                and fact.category == old["category"]
                and fact.evidence_refs == old["evidence_refs"]
            )
            identifier = fact.fact_id
            evidence_refs = fact.evidence_refs if unchanged else []
            confirmation = (
                "confirmed"
                if unchanged and fact.confirmation == "confirmed"
                else "user_provided"
                if not unchanged or old["confirmation"] == "user_provided"
                else "needs_confirmation"
            )
        confirmed.append(
            {
                "fact_id": identifier,
                "category": fact.category,
                "text": fact.text,
                "confirmation": confirmation,
                "evidence_refs": evidence_refs,
            }
        )

    profile = {"facts": confirmed, "evidence_blocks": old_profile["evidence_blocks"]}
    try:
        updated = store.mutate(
            session_id,
            principal.user_id,
            principal.session_id,
            if_match,
            state="cv_confirmed",
            changes={
                "cv_profile": profile,
                "current_analysis_id": None,
                "analysis": None,
                "recommendations": None,
                "job_description": None,
                "target_title": None,
            },
        )
    except StaleSessionETag as exc:
        raise HTTPException(
            status_code=412,
            detail={"code": "revision_conflict", "revision": exc.revision},
            headers={"ETag": exc.current_etag},
        ) from exc
    except InvalidSessionTransition as exc:
        raise _error(422, "invalid_state_transition") from exc
    response.headers["ETag"] = updated.etag
    return {"revision": updated.revision, "state": updated.state, "cv_profile": updated.cv_profile}
