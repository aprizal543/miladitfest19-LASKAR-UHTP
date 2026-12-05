"""Single-process temporary analysis session store."""

from __future__ import annotations

import secrets
import threading
import time
from collections.abc import Callable
from copy import deepcopy
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from typing import Literal
from uuid import UUID, uuid4

SessionState = Literal[
    "created",
    "awaiting_cv",
    "cv_processing",
    "awaiting_cv_confirmation",
    "cv_confirmed",
    "awaiting_target",
    "analysis_processing",
    "analysis_ready",
    "recommendations_ready",
    "expired",
    "deleted",
]

INACTIVITY = timedelta(minutes=60)
ABSOLUTE_LIFETIME = timedelta(hours=4)


class SessionNotFound(Exception):
    pass


class SessionRevoked(Exception):
    """A request authenticated before revocation may not create new state."""


class SessionLimitReached(Exception):
    """An owner reached the configured active analysis-session limit."""


class SessionCapacityReached(Exception):
    """The single-process session store reached its configured capacity."""


class StaleSessionETag(Exception):
    def __init__(self, current_etag: str, revision: int):
        self.current_etag = current_etag
        self.revision = revision
        super().__init__("revision_conflict")


class InvalidSessionTransition(Exception):
    pass


_ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    "created": {"awaiting_cv", "cv_processing", "awaiting_cv_confirmation"},
    "awaiting_cv": {"cv_processing", "awaiting_cv_confirmation"},
    "cv_processing": {"awaiting_cv", "awaiting_cv_confirmation"},
    "awaiting_cv_confirmation": {"awaiting_cv", "cv_processing", "cv_confirmed"},
    "cv_confirmed": {
        "cv_confirmed",
        "cv_processing",
        "awaiting_target",
        "analysis_processing",
    },
    "awaiting_target": {"cv_confirmed", "cv_processing", "analysis_processing"},
    "analysis_processing": {"analysis_ready", "awaiting_target", "cv_confirmed"},
    "analysis_ready": {
        "analysis_processing",
        "recommendations_ready",
        "cv_confirmed",
        "cv_processing",
        "awaiting_target",
    },
    "recommendations_ready": {
        "recommendations_ready",
        "analysis_processing",
        "cv_confirmed",
        "cv_processing",
        "awaiting_target",
    },
}


@dataclass
class AnalysisSession:
    session_id: UUID
    owner_user_id: str
    auth_session_id: str
    revision: int
    state: SessionState
    created_at: datetime
    last_activity_at: datetime
    etag: str
    analysis_revision: int = 0
    current_analysis_id: UUID | None = None
    cv_profile: dict | None = None
    cv_text: str | None = None
    cv_evidence: list[dict] = field(default_factory=list)
    ai_consent: bool = False
    analysis_failure_code: str | None = None
    job_description: str | None = None
    target_title: str | None = None
    analysis: dict | None = None
    recommendations: dict | None = None
    learning_preferences: dict = field(default_factory=dict)

    @property
    def expires_at(self) -> datetime:
        return min(self.last_activity_at + INACTIVITY, self.created_at + ABSOLUTE_LIFETIME)


class AnalysisSessionStore:
    """Thread-atomic store; use one Uvicorn worker while sessions are in memory."""

    def __init__(
        self,
        *,
        clock: Callable[[], datetime] | None = None,
        revocation_retention_seconds: float = 300.0,
        max_sessions: int = 500,
        max_sessions_per_user: int = 3,
    ):
        if max_sessions < 1 or max_sessions_per_user < 1:
            raise ValueError("session limits must be positive")
        self._clock = clock or (lambda: datetime.now(UTC))
        self._revocation_retention_seconds = revocation_retention_seconds
        self._max_sessions = max_sessions
        self._max_sessions_per_user = max_sessions_per_user
        self._sessions: dict[UUID, AnalysisSession] = {}
        self._revoked_auth_sessions: dict[str, float] = {}
        self._revoked_users: dict[str, float] = {}
        self._lock = threading.RLock()

    @staticmethod
    def _etag() -> str:
        return f'"fk-{secrets.token_urlsafe(24)}"'

    def _expire_locked(self, now: datetime) -> None:
        expired = [key for key, item in self._sessions.items() if item.expires_at <= now]
        for key in expired:
            del self._sessions[key]

    def _prune_revocations_locked(self) -> None:
        now = time.monotonic()
        self._revoked_auth_sessions = {
            key: expiry for key, expiry in self._revoked_auth_sessions.items() if expiry > now
        }
        self._revoked_users = {
            key: expiry for key, expiry in self._revoked_users.items() if expiry > now
        }

    def _is_revoked_locked(self, owner_user_id: str, auth_session_id: str) -> bool:
        self._prune_revocations_locked()
        return (
            auth_session_id in self._revoked_auth_sessions or owner_user_id in self._revoked_users
        )

    def create(self, owner_user_id: str, auth_session_id: str) -> AnalysisSession:
        with self._lock:
            now = self._clock()
            self._expire_locked(now)
            if self._is_revoked_locked(owner_user_id, auth_session_id):
                raise SessionRevoked
            if len(self._sessions) >= self._max_sessions:
                raise SessionCapacityReached
            if (
                sum(item.owner_user_id == owner_user_id for item in self._sessions.values())
                >= self._max_sessions_per_user
            ):
                raise SessionLimitReached
            item = AnalysisSession(
                session_id=uuid4(),
                owner_user_id=owner_user_id,
                auth_session_id=auth_session_id,
                revision=0,
                state="created",
                created_at=now,
                last_activity_at=now,
                etag=self._etag(),
            )
            self._sessions[item.session_id] = item
            return deepcopy(item)

    def _owned_locked(
        self, session_id: UUID, owner_user_id: str, auth_session_id: str
    ) -> AnalysisSession:
        now = self._clock()
        self._expire_locked(now)
        if self._is_revoked_locked(owner_user_id, auth_session_id):
            raise SessionNotFound
        item = self._sessions.get(session_id)
        if (
            item is None
            or item.owner_user_id != owner_user_id
            or item.auth_session_id != auth_session_id
        ):
            raise SessionNotFound
        return item

    def get(self, session_id: UUID, owner_user_id: str, auth_session_id: str) -> AnalysisSession:
        with self._lock:
            item = self._owned_locked(session_id, owner_user_id, auth_session_id)
            item.last_activity_at = self._clock()
            item.etag = self._etag()
            return deepcopy(item)

    def peek(self, session_id: UUID) -> AnalysisSession:
        """Internal/testing snapshot; it does not refresh user activity."""
        with self._lock:
            item = self._sessions.get(session_id)
            if item is None:
                raise SessionNotFound
            return deepcopy(item)

    def check_etag(
        self, session_id: UUID, owner_user_id: str, auth_session_id: str, if_match: str
    ) -> AnalysisSession:
        """Validate ownership and a mutation precondition without refreshing activity."""
        with self._lock:
            item = self._owned_locked(session_id, owner_user_id, auth_session_id)
            if not secrets.compare_digest(item.etag, if_match):
                raise StaleSessionETag(item.etag, item.revision)
            return deepcopy(item)

    def publish_analysis(
        self,
        session_id: UUID,
        owner_user_id: str,
        auth_session_id: str,
        analysis_id: UUID,
        analysis_revision: int,
        expected_input_revision: int,
        analysis: dict,
    ) -> bool:
        """Publish only if the exact input and current analysis are still live."""
        with self._lock:
            try:
                item = self._owned_locked(session_id, owner_user_id, auth_session_id)
            except SessionNotFound:
                return False
            if (
                item.current_analysis_id != analysis_id
                or item.analysis_revision != analysis_revision
                or item.revision != expected_input_revision
                or item.state != "analysis_processing"
            ):
                return False
            item.analysis = deepcopy(analysis)
            item.analysis_failure_code = None
            item.state = "analysis_ready"
            item.revision += 1
            item.last_activity_at = self._clock()
            item.etag = self._etag()
            return True

    def fail_analysis(
        self,
        session_id: UUID,
        owner_user_id: str,
        auth_session_id: str,
        analysis_id: UUID,
        analysis_revision: int,
        expected_input_revision: int,
        safe_code: str,
    ) -> bool:
        """End current work without publishing partial output or reviving stale sessions."""
        with self._lock:
            try:
                item = self._owned_locked(session_id, owner_user_id, auth_session_id)
            except SessionNotFound:
                return False
            if (
                item.current_analysis_id != analysis_id
                or item.analysis_revision != analysis_revision
                or item.revision != expected_input_revision
                or item.state != "analysis_processing"
            ):
                return False
            item.state = "awaiting_target"
            item.analysis_failure_code = safe_code
            item.revision += 1
            item.last_activity_at = self._clock()
            item.etag = self._etag()
            return True

    def mutate(
        self,
        session_id: UUID,
        owner_user_id: str,
        auth_session_id: str,
        if_match: str,
        *,
        state: SessionState | None = None,
        changes: dict | None = None,
        increment_analysis_revision: bool = False,
    ) -> AnalysisSession:
        with self._lock:
            item = self._owned_locked(session_id, owner_user_id, auth_session_id)
            if not secrets.compare_digest(item.etag, if_match):
                raise StaleSessionETag(item.etag, item.revision)
            if state is not None:
                if state not in _ALLOWED_TRANSITIONS.get(item.state, set()):
                    raise InvalidSessionTransition
                item.state = state
            for key, value in (changes or {}).items():
                if key.startswith("_") or not hasattr(item, key):
                    raise ValueError("invalid session field")
                setattr(item, key, deepcopy(value))
            if increment_analysis_revision:
                item.analysis_revision += 1
            item.revision += 1
            item.last_activity_at = self._clock()
            item.etag = self._etag()
            return deepcopy(item)

    def delete(
        self, session_id: UUID, owner_user_id: str, auth_session_id: str, if_match: str
    ) -> None:
        with self._lock:
            item = self._owned_locked(session_id, owner_user_id, auth_session_id)
            if not secrets.compare_digest(item.etag, if_match):
                raise StaleSessionETag(item.etag, item.revision)
            del self._sessions[session_id]

    def revoke_auth_session(self, auth_session_id: str) -> None:
        with self._lock:
            self._revoked_auth_sessions[auth_session_id] = (
                time.monotonic() + self._revocation_retention_seconds
            )
            doomed = [
                key
                for key, item in self._sessions.items()
                if item.auth_session_id == auth_session_id
            ]
            for key in doomed:
                del self._sessions[key]

    def revoke_user(self, owner_user_id: str) -> None:
        with self._lock:
            self._revoked_users[owner_user_id] = (
                time.monotonic() + self._revocation_retention_seconds
            )
            doomed = [
                key for key, item in self._sessions.items() if item.owner_user_id == owner_user_id
            ]
            for key in doomed:
                del self._sessions[key]

    def cleanup_expired(self) -> int:
        with self._lock:
            before = len(self._sessions)
            self._expire_locked(self._clock())
            return before - len(self._sessions)

    def count(self) -> int:
        with self._lock:
            self._expire_locked(self._clock())
            return len(self._sessions)
