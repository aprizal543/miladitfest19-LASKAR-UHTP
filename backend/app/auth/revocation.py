"""Short-lived local fences applied before auth revocation is acknowledged."""

import time


class RevocationRegistry:
    def __init__(self, *, retention_seconds: float = 300.0):
        self.retention_seconds = retention_seconds
        self._sessions: dict[str, float] = {}
        self._users: dict[str, float] = {}

    def revoke_session(self, session_id: str) -> None:
        self._sessions[session_id] = time.monotonic() + self.retention_seconds

    def revoke_user(self, user_id: str) -> None:
        self._users[user_id] = time.monotonic() + self.retention_seconds

    def is_revoked(self, user_id: str, session_id: str) -> bool:
        now = time.monotonic()
        self._sessions = {key: expiry for key, expiry in self._sessions.items() if expiry > now}
        self._users = {key: expiry for key, expiry in self._users.items() if expiry > now}
        return session_id in self._sessions or user_id in self._users
