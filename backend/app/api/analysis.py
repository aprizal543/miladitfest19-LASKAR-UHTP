"""Asynchronous analysis submission."""

import asyncio
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.ai.capacity import InferenceCapacity
from app.ai.gemini import GeminiAdapter
from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.rate_limit import enforce_user_rate_limit
from app.repositories.catalog import load_skill_taxonomy
from app.services.analysis import run_analysis
from app.services.sessions import InvalidSessionTransition, SessionNotFound, StaleSessionETag

router = APIRouter()
Principal = Annotated[AuthenticatedPrincipal, Depends(require_authenticated_user)]


class AnalysisRequestDTO(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)

    target_title: str = Field(min_length=1, max_length=200)
    job_description: str = Field(min_length=1, max_length=15_000)
    locale: Literal["id-ID"] = "id-ID"


def _error(status: int, code: str) -> HTTPException:
    return HTTPException(status_code=status, detail={"code": code})


@router.post(
    "/api/v1/sessions/{session_id}/analysis", status_code=202, operation_id="createAnalysis"
)
async def create_analysis(
    session_id: UUID,
    request: Request,
    principal: Principal,
    response: Response,
    if_match: Annotated[str, Header(alias="If-Match", pattern=r'^"[^\"]+"$')],
) -> dict:
    enforce_user_rate_limit(
        request, principal.user_id, "analysis-submit", limit=10, window_seconds=3600
    )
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
    except InvalidSessionTransition as exc:
        raise _error(422, "invalid_state_transition") from exc

    if not current.ai_consent:
        raise _error(422, "consent_required")
    if not getattr(request.app.state, "ai_processing_policy_verified", False):
        raise _error(503, "ai_unavailable")
    if current.cv_profile is None or current.state not in {
        "cv_confirmed",
        "awaiting_target",
        "analysis_ready",
        "recommendations_ready",
    }:
        raise _error(422, "cv_confirmation_required")
    if any(
        fact.get("confirmation") == "needs_confirmation"
        for fact in current.cv_profile.get("facts", [])
    ):
        raise _error(422, "cv_confirmation_required")

    try:
        payload = AnalysisRequestDTO.model_validate(await request.json())
    except (ValidationError, ValueError) as exc:
        raise _error(422, "invalid_request") from exc
    if not payload.job_description.strip():
        raise _error(422, "job_description_required")

    capacity: InferenceCapacity = request.app.state.ai_capacity
    if not await capacity.try_acquire():
        raise HTTPException(
            status_code=429,
            detail={"code": "rate_limited"},
            headers={"Retry-After": "5"},
        )
    analysis_id = uuid4()
    try:
        snapshot = store.mutate(
            session_id,
            principal.user_id,
            principal.session_id,
            if_match,
            state="analysis_processing",
            increment_analysis_revision=True,
            changes={
                "current_analysis_id": analysis_id,
                "analysis_failure_code": None,
                "target_title": payload.target_title,
                "job_description": payload.job_description,
                "analysis": None,
                "recommendations": None,
            },
        )
    except StaleSessionETag as exc:
        await capacity.release()
        raise HTTPException(
            status_code=412,
            detail={"code": "revision_conflict", "revision": exc.revision},
            headers={"ETag": exc.current_etag},
        ) from exc
    except InvalidSessionTransition as exc:
        await capacity.release()
        raise _error(422, "invalid_state_transition") from exc
    except SessionNotFound as exc:
        await capacity.release()
        raise _error(404, "session_not_found") from exc

    canonical_skills = getattr(request.app.state, "canonical_skills", None)
    aliases = getattr(request.app.state, "verified_skill_aliases", None)
    if canonical_skills is None:
        try:
            canonical_skills, aliases = await asyncio.to_thread(
                load_skill_taxonomy, request.app.state.settings
            )
        except Exception:
            canonical_skills, aliases = [], {}

    async def execute_analysis() -> None:
        try:
            await run_analysis(
                getattr(request.app.state, "ai_adapter", None) or GeminiAdapter(allow_live=False),
                store,
                snapshot,
                canonical_skills,
                aliases or {},
            )
        finally:
            await capacity.release()

    try:
        task = asyncio.create_task(execute_analysis())
    except Exception:
        await capacity.release()
        store.fail_analysis(
            session_id,
            principal.user_id,
            principal.session_id,
            analysis_id,
            snapshot.analysis_revision,
            snapshot.revision,
            "analysis_unavailable",
        )
        raise
    request.app.state.analysis_tasks.add(task)
    task.add_done_callback(request.app.state.analysis_tasks.discard)
    response.headers["ETag"] = snapshot.etag
    response.headers["Location"] = f"/api/v1/sessions/{session_id}"
    return {
        "analysis_id": str(analysis_id),
        "analysis_revision": snapshot.analysis_revision,
        "revision": snapshot.revision,
        "state": "analysis_processing",
    }
