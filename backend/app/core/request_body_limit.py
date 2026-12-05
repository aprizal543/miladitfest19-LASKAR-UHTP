"""Bound request bodies before FastAPI or multipart parsing can buffer them."""

from __future__ import annotations

import asyncio
from threading import Lock
from uuid import uuid4

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send


class RequestBodyLimitMiddleware:
    def __init__(
        self,
        app: ASGIApp,
        *,
        json_max_bytes: int = 1024 * 1024,
        multipart_max_bytes: int = 10 * 1024 * 1024 + 64 * 1024,
        max_concurrent_bodies: int = 2,
        read_timeout_seconds: float = 60.0,
    ) -> None:
        if (
            json_max_bytes < 1
            or multipart_max_bytes < 1
            or max_concurrent_bodies < 1
            or read_timeout_seconds <= 0
        ):
            raise ValueError("request body limits must be positive")
        self.app = app
        self.json_max_bytes = json_max_bytes
        self.multipart_max_bytes = multipart_max_bytes
        self.max_concurrent_bodies = max_concurrent_bodies
        self.read_timeout_seconds = read_timeout_seconds
        self._active_bodies = 0
        self._admission_lock = Lock()

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = scope.get("headers", [])
        content_type = next(
            (
                value.decode("latin-1").split(";", 1)[0].strip().lower()
                for name, value in headers
                if name.lower() == b"content-type"
            ),
            "",
        )
        is_cv_upload = (
            scope.get("method") == "PUT"
            and str(scope.get("path", "")).startswith("/api/v1/sessions/")
            and str(scope.get("path", "")).endswith("/cv")
            and content_type == "multipart/form-data"
        )
        limit = self.multipart_max_bytes if is_cv_upload else self.json_max_bytes
        too_large_code = "file_too_large" if is_cv_upload else "invalid_request"

        content_lengths = [value for name, value in headers if name.lower() == b"content-length"]
        if content_lengths:
            if len(content_lengths) != 1:
                await self._send_error(scope, receive, send, 400, "invalid_request")
                return
            try:
                declared_length = int(content_lengths[0])
            except ValueError:
                await self._send_error(scope, receive, send, 400, "invalid_request")
                return
            if declared_length < 0:
                await self._send_error(scope, receive, send, 400, "invalid_request")
                return
            if declared_length > limit:
                await self._send_error(scope, receive, send, 413, too_large_code)
                return

        rejected = False
        with self._admission_lock:
            if self._active_bodies >= self.max_concurrent_bodies:
                rejected = True
            else:
                self._active_bodies += 1
        if rejected:
            await self._send_error(scope, receive, send, 429, "rate_limited", retry_after="1")
            return

        chunks: list[bytes] = []
        received = 0
        try:
            try:
                async with asyncio.timeout(self.read_timeout_seconds):
                    while True:
                        message = await receive()
                        if message["type"] == "http.disconnect":
                            return
                        if message["type"] != "http.request":
                            continue
                        chunk = message.get("body", b"")
                        received += len(chunk)
                        if received > limit:
                            await self._send_error(scope, receive, send, 413, too_large_code)
                            return
                        chunks.append(chunk)
                        if not message.get("more_body", False):
                            break
            except TimeoutError:
                await self._send_error(scope, receive, send, 408, "invalid_request")
                return

            next_chunk = 0

            async def replay_receive() -> Message:
                nonlocal next_chunk
                if next_chunk >= len(chunks):
                    return {"type": "http.request", "body": b"", "more_body": False}
                chunk = chunks[next_chunk]
                next_chunk += 1
                return {
                    "type": "http.request",
                    "body": chunk,
                    "more_body": next_chunk < len(chunks),
                }

            await self.app(scope, replay_receive, send)
        finally:
            with self._admission_lock:
                self._active_bodies -= 1

    @staticmethod
    async def _send_error(
        scope: Scope,
        receive: Receive,
        send: Send,
        status: int,
        code: str,
        *,
        retry_after: str | None = None,
    ) -> None:
        request_id = uuid4().hex
        message = (
            "Ukuran permintaan melebihi batas yang diizinkan."
            if status == 413
            else (
                "Waktu penerimaan permintaan habis."
                if status == 408
                else "Batas permintaan sementara tercapai."
                if status == 429
                else "Header permintaan tidak valid."
            )
        )
        headers = {"X-Request-ID": request_id, "Cache-Control": "no-store"}
        if retry_after:
            headers["Retry-After"] = retry_after
        response = JSONResponse(
            status_code=status,
            content={
                "error": {
                    "code": code,
                    "message": message,
                    "request_id": request_id,
                    "retryable": status in {408, 429},
                    "details": {},
                }
            },
            headers=headers,
        )
        await response(scope, receive, send)
