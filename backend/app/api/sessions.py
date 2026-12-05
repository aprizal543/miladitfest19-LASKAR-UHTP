"""Authenticated temporary analysis-session operations."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response

from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.rate_limit import enforce_user_rate_limit
from app.services.sessions import (
    AnalysisSession,
    SessionCapacityReached,
    SessionLimitReached,
    SessionNotFound,
    SessionRevoked,
    StaleSessionETag,
)

router = APIRouter(prefix="/api/v1/sessions", tags=["Sessions"])
Principal = Annotated[AuthenticatedPrincipal, Depends(require_authenticated_user)]


def _store(request: Request):
    return request.app.state.analysis_sessions


def _view(item: AnalysisSession) -> dict:
    result = {
        "session_id": str(item.session_id),
        "revision": item.revision,
        "state": item.state,
        "expires_at": item.expires_at.isoformat().replace("+00:00", "Z"),
    }
    if item.cv_profile is not None:
        result["cv_profile"] = item.cv_profile
    if item.analysis is not None:
        result["analysis"] = item.analysis
    if item.recommendations is not None:
        result["recommendations"] = item.recommendations
    return result


def _raise_missing() -> None:
    raise HTTPException(status_code=404, detail={"code": "session_not_found"})


def _raise_stale(exc: StaleSessionETag) -> None:
    raise HTTPException(
        status_code=412,
        detail={"code": "revision_conflict", "revision": exc.revision},
        headers={"ETag": exc.current_etag},
    ) from exc


@router.post("", status_code=201, operation_id="createSession")
async def create_session(request: Request, principal: Principal, response: Response) -> dict:
    enforce_user_rate_limit(
        request, principal.user_id, "session-create", limit=10, window_seconds=60
    )
    try:
        item = _store(request).create(principal.user_id, principal.session_id)
    except SessionRevoked as exc:
        raise HTTPException(status_code=401, detail={"code": "inactive_session"}) from exc
    except (SessionCapacityReached, SessionLimitReached) as exc:
        raise HTTPException(
            status_code=429,
            detail={"code": "rate_limited"},
            headers={"Retry-After": "60"},
        ) from exc
    response.headers["ETag"] = item.etag
    return {
        "session_id": str(item.session_id),
        "revision": item.revision,
        "state": item.state,
        "expires_at": item.expires_at.isoformat().replace("+00:00", "Z"),
    }


@router.get("/{session_id}", operation_id="getSession")
async def get_session(
    session_id: UUID, request: Request, principal: Principal, response: Response
) -> dict:
    try:
        item = _store(request).get(session_id, principal.user_id, principal.session_id)
    except SessionNotFound:
        _raise_missing()
    response.headers["ETag"] = item.etag
    return _view(item)


@router.delete("/{session_id}", status_code=204, operation_id="deleteSession")
async def delete_session(
    session_id: UUID,
    request: Request,
    principal: Principal,
    if_match: Annotated[str, Header(alias="If-Match", pattern=r'^"[^\"]+"$')],
) -> Response:
    try:
        _store(request).delete(session_id, principal.user_id, principal.session_id, if_match)
    except SessionNotFound:
        _raise_missing()
    except StaleSessionETag as exc:
        _raise_stale(exc)
    return Response(status_code=204)
