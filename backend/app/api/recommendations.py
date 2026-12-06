"""Atomic learning-need decisions and deterministic course recommendations."""

from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.auth.verification import AuthenticatedPrincipal, require_authenticated_user
from app.core.rate_limit import enforce_user_rate_limit
from app.domain.career import rank_courses
from app.repositories.catalog import load_verified_courses
from app.services.sessions import InvalidSessionTransition, SessionNotFound, StaleSessionETag

router = APIRouter()
Principal = Annotated[AuthenticatedPrincipal, Depends(require_authenticated_user)]


class StrictDTO(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class NeedDecision(StrictDTO):
    learning_need_id: UUID
    decision: Literal["already_mastered", "willing_to_learn", "needs_clarification", "not_selected"]
    mastered_skill_name: str | None


class Preferences(StrictDTO):
    max_budget: float | None = Field(default=None, ge=0)
    currency: str | None = Field(default=None, min_length=3, max_length=3)
    language: str | None = None
    language_mandatory: bool = False
    max_duration_minutes: int | None = Field(default=None, ge=1)
    duration_mandatory: bool = False
    difficulty: str | None = None
    difficulty_mandatory: bool = False


class RecommendationRequestDTO(StrictDTO):
    analysis_revision: int = Field(ge=1)
    learning_need_decisions: list[NeedDecision] = Field(min_length=1)
    preferences: Preferences


def _error(status: int, code: str) -> HTTPException:
    return HTTPException(status_code=status, detail={"code": code})


def _timestamp(value: datetime) -> str:
    return value.isoformat().replace("+00:00", "Z")


def _constraints(preferences: dict) -> list[str]:
    result = []
    if preferences.get("max_budget") is not None:
        currency = preferences.get("currency")
        amount = f"{preferences['max_budget']:,.0f}".replace(",", ".")
        result.append(f"Anggaran maksimum {amount} {currency or ''}".strip())
    if preferences.get("language_mandatory"):
        result.append(f"Bahasa wajib: {preferences.get('language') or 'tidak ditentukan'}")
    if preferences.get("duration_mandatory"):
        result.append(f"Durasi maksimum wajib: {preferences.get('max_duration_minutes')} menit")
    if preferences.get("difficulty_mandatory"):
        result.append(f"Tingkat wajib: {preferences.get('difficulty') or 'tidak ditentukan'}")
    return result


def _course_card(row, needs: list[dict]) -> dict:
    course = row.course
    matched = sorted(
        {
            tag
            for need in needs
            for tag in course["skill_tags"]
            if tag.casefold() in {name.casefold() for name in need["skill_names"]}
        }
    )
    price = course.get("access_price_amount")
    price_text = None
    if price is not None:
        price_text = f"{price:g} {course.get('currency') or ''}".strip()
    if price == 0:
        price_text = f"Gratis ({course.get('currency') or 'mata uang terverifikasi'})"
    known = []
    if course.get("difficulty"):
        known.append(f"tingkat {course['difficulty']}")
    if course.get("language"):
        known.append(f"bahasa {course['language']}")
    reason = f"Mencakup keterampilan {', '.join(matched)}."
    if known:
        reason += f" Metadata yang diketahui: {', '.join(known)}."
    return {
        "course_id": course["course_id"],
        "title": course["title"],
        "provider": course["provider"],
        "official_url": course["official_url"],
        "skill_tags": course["skill_tags"],
        "difficulty": course.get("difficulty"),
        "language": course.get("language"),
        "access_price": price_text,
        "duration_minutes": course.get("duration_minutes"),
        "prerequisites": course.get("prerequisites", []),
        "metadata_verified_at": _timestamp(course["metadata_verified_at"]),
        "reason": reason,
    }


@router.post(
    "/api/v1/sessions/{session_id}/recommendations",
    operation_id="createRecommendations",
)
async def create_recommendations(
    session_id: UUID,
    request: Request,
    principal: Principal,
    response: Response,
    if_match: Annotated[str, Header(alias="If-Match", pattern=r'^"[^\"]+"$')],
) -> dict:
    enforce_user_rate_limit(
        request, principal.user_id, "recommendation", limit=30, window_seconds=60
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
    analysis = current.analysis
    if analysis is None or current.state not in {"analysis_ready", "recommendations_ready"}:
        raise _error(422, "analysis_not_ready")
    try:
        payload = RecommendationRequestDTO.model_validate_json(await request.body())
    except (ValidationError, ValueError) as exc:
        raise _error(422, "invalid_request") from exc
    requested_ids = [item.learning_need_id for item in payload.learning_need_decisions]
    if (
        len(requested_ids) != len(set(requested_ids))
        or payload.analysis_revision != current.analysis_revision
    ):
        raise _error(422, "invalid_learning_need")
    needs = analysis.get("learning_needs", [])
    needs_by_id = {UUID(item["learning_need_id"]): item for item in needs}
    if any(identifier not in needs_by_id for identifier in requested_ids):
        raise _error(422, "invalid_learning_need")

    updated_needs = [dict(item) for item in needs]
    updated_by_id = {UUID(item["learning_need_id"]): item for item in updated_needs}
    for decision in payload.learning_need_decisions:
        need = updated_by_id[decision.learning_need_id]
        if decision.decision == "already_mastered" and need.get("alternative_logic") == "or":
            if decision.mastered_skill_name not in need["skill_names"]:
                raise _error(422, "invalid_learning_need")
        if decision.decision != "already_mastered" and decision.mastered_skill_name is not None:
            raise _error(422, "invalid_learning_need")
        need["confirmation_state"] = decision.decision
        if decision.decision == "already_mastered":
            mastered_skill = decision.mastered_skill_name or need["skill_names"][0]
            for priority in analysis.get("development_priorities", []):
                if need["requirement_id"] in priority.get("related_requirement_ids", []):
                    priority["action"] = "improve_cv"
                    priority["rationale"] = (
                        f"Anda menyatakan telah menguasai {mastered_skill}; "
                        "perkuat bukti yang relevan pada CV."
                    )

    preferences = payload.preferences.model_dump()
    confirmations = [
        {
            "learning_need_id": item["learning_need_id"],
            "confirmation_state": item["confirmation_state"],
        }
        for item in updated_needs
    ]
    pending = any(item["confirmation_state"] == "pending" for item in updated_needs)
    willing = [item for item in updated_needs if item["confirmation_state"] == "willing_to_learn"]
    catalog_ready = False
    courses: list[dict] = []
    state: str
    message: str
    if pending:
        state, message = (
            "needs_confirmation",
            "Konfirmasikan seluruh kebutuhan belajar sebelum meminta kursus.",
        )
    elif not willing:
        state, message = (
            "no_learning_selected",
            "Belum ada kebutuhan belajar yang dipilih untuk rekomendasi kursus.",
        )
    else:
        loader = getattr(request.app.state, "catalog_loader", None) or (
            lambda: load_verified_courses(request.app.state.settings)
        )
        try:
            courses, catalog_ready = loader()
        except Exception:
            courses, catalog_ready = [], False
        if not catalog_ready:
            state, message = (
                "catalog_unavailable",
                "Katalog kursus terverifikasi dan berizin belum tersedia.",
            )
        else:
            requirement_by_id = {
                item["requirement_id"]: item for item in analysis.get("requirements", [])
            }
            ranked = rank_courses(
                courses,
                willing,
                requirement_by_id,
                preferences,
            )
            if not ranked:
                state, message = (
                    "no_eligible_course",
                    "Tidak ada kursus katalog yang memenuhi kebutuhan dan batas pilihan Anda.",
                )
            else:
                state, message = (
                    "available",
                    "Kursus berikut sesuai dengan kebutuhan belajar dan pilihan Anda.",
                )
                courses = [_course_card(row, willing) for row in ranked]

    result = {
        "analysis_revision": current.analysis_revision,
        "state": state,
        "learning_need_confirmations": confirmations,
        "courses": courses if state == "available" else [],
        "applied_constraints": _constraints(preferences),
        "message": message,
    }
    analysis["learning_needs"] = updated_needs
    try:
        updated = store.mutate(
            session_id,
            principal.user_id,
            principal.session_id,
            if_match,
            state="recommendations_ready",
            changes={
                "analysis": analysis,
                "recommendations": result,
                "learning_preferences": preferences,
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
    return result
