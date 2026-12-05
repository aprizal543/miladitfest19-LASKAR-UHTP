"""Admission control for provider work in the single-worker MVP."""

import asyncio


class InferenceCapacity:
    def __init__(self, *, max_inflight: int = 2) -> None:
        if max_inflight < 1:
            raise ValueError("max_inflight must be positive")
        self.max_inflight = max_inflight
        self._active = 0
        self._lock = asyncio.Lock()

    @property
    def active(self) -> int:
        return self._active

    async def try_acquire(self) -> bool:
        async with self._lock:
            if self._active >= self.max_inflight:
                return False
            self._active += 1
            return True

    async def release(self) -> None:
        async with self._lock:
            if self._active < 1:
                raise RuntimeError("inference capacity released without reservation")
            self._active -= 1
