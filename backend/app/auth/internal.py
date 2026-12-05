"""Private, shared-secret endpoints for Better Auth lifecycle callbacks."""

import secrets

from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field

from app.auth.revocation import RevocationRegistry

router = APIRouter(include_in_schema=False)


class SessionRevocation(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    session_id: str = Field(alias="sessionId", min_length=1, max_length=200)


class UserRevocation(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    user_id: str = Field(alias="userId", min_length=1, max_length=200)


def _authorize(request: Request, supplied_secret: str | None) -> RevocationRegistry:
    expected = getattr(request.app.state, "internal_service_secret", None)
    if not expected:
        raise HTTPException(status_code=503, detail={"code": "internal_auth_unavailable"})
    if not supplied_secret or not secrets.compare_digest(supplied_secret, expected):
        raise HTTPException(status_code=401, detail={"code": "internal_auth_failed"})
    return request.app.state.revocation_registry


@router.post("/internal/auth/sessions/revoke")
async def revoke_session(
    payload: SessionRevocation,
    request: Request,
    service_secret: str | None = Header(default=None, alias="X-FixKarier-Internal-Secret"),
) -> dict[str, bool]:
    registry = _authorize(request, service_secret)
    registry.revoke_session(payload.session_id)
    request.app.state.analysis_sessions.revoke_auth_session(payload.session_id)
    return {"revoked": True}


@router.post("/internal/auth/users/revoke")
async def revoke_user(
    payload: UserRevocation,
    request: Request,
    service_secret: str | None = Header(default=None, alias="X-FixKarier-Internal-Secret"),
) -> dict[str, bool]:
    registry = _authorize(request, service_secret)
    registry.revoke_user(payload.user_id)
    request.app.state.analysis_sessions.revoke_user(payload.user_id)
    return {"revoked": True}
