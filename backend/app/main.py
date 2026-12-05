from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.api.health import router as health_router
from app.auth.internal import router as internal_auth_router
from app.auth.revocation import RevocationRegistry
from app.auth.verification import AuthSettings, AuthVerifier
from app.core.config import Settings
from app.db.session import dispose_database


def _error(request: Request, code: str, message: str, status: int) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        content={
            "error": {
                "code": code,
                "message": message,
                "request_id": request.state.request_id,
                "retryable": False,
                "details": {},
            }
        },
        headers={"X-Request-ID": request.state.request_id, "Cache-Control": "no-store"},
    )


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings()

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        yield
        dispose_database()

    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)
    app.state.settings = settings
    app.state.revocation_registry = RevocationRegistry()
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
        if exc.status_code == 404:
            return _error(request, "not_found", "Halaman tidak ditemukan.", 404)
        return _error(request, "request_error", "Permintaan tidak dapat diproses.", exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, _exc: RequestValidationError):
        return _error(request, "invalid_request", "Data permintaan tidak valid.", 422)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_origin],
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type", "If-Match"],
    )
    app.include_router(health_router)
    app.include_router(internal_auth_router)
    return app


app = create_app()
