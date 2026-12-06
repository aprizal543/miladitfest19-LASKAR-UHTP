"""Bounded process-local rolling-window limits for the single-worker MVP."""

from __future__ import annotations

import threading
import time
from collections import OrderedDict, deque
from collections.abc import Callable

from fastapi import HTTPException, Request


class InMemoryRateLimiter:
    def __init__(
        self,
        *,
        clock: Callable[[], float] | None = None,
        max_keys: int = 10_000,
    ) -> None:
        self._clock = clock or time.monotonic
        self._max_keys = max_keys
        self._requests: OrderedDict[str, deque[float]] = OrderedDict()
        self._lock = threading.Lock()

    @property
    def key_count(self) -> int:
        with self._lock:
            return len(self._requests)

    def check(self, key: str, *, limit: int, window_seconds: float) -> int | None:
        """Return Retry-After seconds when full, otherwise record and allow."""
        now = self._clock()
        cutoff = now - window_seconds
        with self._lock:
            requests = self._requests.get(key)
            if requests is not None:
                while requests and requests[0] <= cutoff:
                    requests.popleft()
                if not requests:
                    del self._requests[key]
                    requests = None
            if requests is None:
                if len(self._requests) >= self._max_keys:
                    for old_key, old_requests in tuple(self._requests.items()):
                        while old_requests and old_requests[0] <= cutoff:
                            old_requests.popleft()
                        if not old_requests:
                            del self._requests[old_key]
                    if len(self._requests) >= self._max_keys:
                        return max(1, int(window_seconds))
                requests = deque()
                self._requests[key] = requests
            self._requests.move_to_end(key)
            if len(requests) >= limit:
                return max(1, int(requests[0] + window_seconds - now + 0.999))
            requests.append(now)
            return None


def enforce_user_rate_limit(
    request: Request,
    user_id: str,
    action: str,
    *,
    limit: int,
    window_seconds: float,
) -> None:
    """Apply a limit to a verified identity; never trust forwarded client IPs."""
    if request.app.state.settings.disable_limits:
        return
    limiter: InMemoryRateLimiter = request.app.state.rate_limiter
    retry_after = limiter.check(f"{user_id}:{action}", limit=limit, window_seconds=window_seconds)
    if retry_after is not None:
        raise HTTPException(
            status_code=429,
            detail={"code": "rate_limited"},
            headers={"Retry-After": str(retry_after)},
        )
