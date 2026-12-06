import asyncio
import logging
import re
from contextlib import asynccontextmanager, suppress
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.ai.capacity import InferenceCapacity
from app.ai.gemini import GeminiAdapter
from app.ai.synthetic import SyntheticOnlyAdapter, synthetic_allowlist
from app.api.analysis import router as analysis_router
from app.api.cv import router as cv_router
from app.api.health import router as health_router
from app.api.recommendations import router as recommendations_router
from app.api.sessions import router as sessions_router
from app.auth.internal import router as internal_auth_router
from app.auth.revocation import RevocationRegistry
from app.auth.verification import AuthSettings, AuthVerifier
from app.core.config import Settings
from app.core.rate_limit import InMemoryRateLimiter
from app.core.request_body_limit import RequestBodyLimitMiddleware
from app.db.session import dispose_database
from app.services.sessions import AnalysisSessionStore


def _error(
    request: Request, code: str, message: str, status: int, details: dict | None = None
) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        content={
            "error": {
                "code": code,
                "message": message,
                "request_id": request.state.request_id,
                "retryable": False,
                "details": details or {},
            }
        },
        headers={"X-Request-ID": request.state.request_id, "Cache-Control": "no-store"},
    )


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings()

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        cleanup_task = asyncio.create_task(_expire_sessions(_app.state.analysis_sessions))
        try:
            yield
        finally:
            cleanup_task.cancel()
            with suppress(asyncio.CancelledError):
                await cleanup_task
            for task in tuple(_app.state.analysis_tasks):
                task.cancel()
            if _app.state.analysis_tasks:
                await asyncio.gather(*_app.state.analysis_tasks, return_exceptions=True)
        dispose_database()

    async def _expire_sessions(store) -> None:
        while True:
            await asyncio.sleep(60)
            store.cleanup_expired()

    app = FastAPI(
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
        lifespan=lifespan,
        max_body_size=None,
    )
    app.state.settings = settings
    app.state.revocation_registry = RevocationRegistry()
    # ponytail: angka besar = praktis tanpa batas selama FIXKARIER_DISABLE_LIMITS.
    unlimited = 1000 if settings.disable_limits else None
    app.state.analysis_sessions = AnalysisSessionStore(max_sessions_per_user=unlimited or 3)
    app.state.rate_limiter = InMemoryRateLimiter()
    app.state.ai_processing_policy_verified = False
    app.state.ai_adapter = None
    if settings.ai_live:
        app.state.ai_processing_policy_verified = True
        app.state.ai_adapter = GeminiAdapter(allow_live=True)
        logging.getLogger(__name__).warning(
            "AI live aktif: semua CV dan lowongan yang diunggah diteruskan ke Gemini."
        )
    elif settings.local_synthetic_ai:
        if settings.database_target != "development" or not re.fullmatch(
            r"http://(localhost|127\.0\.0\.1):\d+", settings.frontend_origin
        ):
            raise RuntimeError(
                "FIXKARIER_LOCAL_SYNTHETIC_AI hanya boleh dengan DATABASE_TARGET=development "
                "dan FIXKARIER_FRONTEND_ORIGIN http://localhost:<port> atau "
                "http://127.0.0.1:<port>"
            )
        app.state.ai_processing_policy_verified = True
        app.state.ai_adapter = SyntheticOnlyAdapter(
            GeminiAdapter(allow_live=True), synthetic_allowlist()
        )
        logging.getLogger(__name__).warning(
            "Mode AI sintetis lokal aktif: hanya fixture sintetis yang diteruskan ke Gemini."
        )
    app.state.ai_capacity = InferenceCapacity(max_inflight=unlimited or 2)
    if settings.disable_limits:
        logging.getLogger(__name__).warning("Semua rate limit dan batas kapasitas dimatikan.")
    app.state.analysis_tasks = set()
    app.state.catalog_loader = None
    app.state.canonical_skills = None
    app.state.verified_skill_aliases = None
    app.state.internal_service_secret = (
        settings.internal_service_secret.get_secret_value()
        if settings.internal_service_secret
        else None
    )
    auth_values = (
        settings.better_auth_jwks_url,
        settings.better_auth_jwt_issuer,
        settings.better_auth_jwt_audience,
        settings.auth_session_verify_url,
        app.state.internal_service_secret,
    )
    if any(auth_values) and not all(auth_values):
        raise ValueError("Authentication verification configuration is incomplete")
    app.state.auth_verifier = (
        AuthVerifier(
            AuthSettings(
                jwks_url=settings.better_auth_jwks_url,
                issuer=settings.better_auth_jwt_issuer,
                audience=settings.better_auth_jwt_audience,
                session_verify_url=settings.auth_session_verify_url,
                internal_secret=app.state.internal_service_secret,
            ),
            revocation_checker=app.state.revocation_registry.is_revoked,
        )
        if all(auth_values)
        else None
    )

    @app.middleware("http")
    async def request_context(request: Request, call_next):
        request.state.request_id = uuid4().hex
        response = await call_next(request)
        response.headers["X-Request-ID"] = request.state.request_id
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException):
        detail = exc.detail if isinstance(exc.detail, dict) else {}
        status_codes = {404: "not_found", 413: "file_too_large", 415: "unsupported_document"}
        code = detail.get("code") or status_codes.get(exc.status_code, "request_error")
        message = {
            "not_found": "Halaman tidak ditemukan.",
            "session_not_found": "Sesi analisis tidak ditemukan.",
            "revision_conflict": "Data sesi telah berubah. Muat ulang sebelum mencoba kembali.",
        }.get(code, "Permintaan tidak dapat diproses.")
        details = (
            {"current_revision": detail["revision"]} if detail.get("revision") is not None else {}
        )
        result = _error(request, code, message, exc.status_code, details)
        for name, value in (exc.headers or {}).items():
            result.headers[name] = value
        return result

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, _exc: RequestValidationError):
        return _error(request, "invalid_request", "Data permintaan tidak valid.", 422)

    app.add_middleware(
        RequestBodyLimitMiddleware,
        json_max_bytes=1024 * 1024,
        multipart_max_bytes=10 * 1024 * 1024 + 64 * 1024,
        max_concurrent_bodies=unlimited or 2,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_origin],
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "If-Match"],
        expose_headers=["ETag", "Retry-After", "X-Request-ID"],
    )
    app.include_router(health_router)
    app.include_router(sessions_router)
    app.include_router(cv_router)
    app.include_router(analysis_router)
    app.include_router(recommendations_router)
    app.include_router(internal_auth_router)
    return app


app = create_app()
