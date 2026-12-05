"""Fail-closed verification of Better Auth-issued FixKarier JWTs."""

import asyncio
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Annotated, Any

import httpx
import jwt
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer


class AuthError(Exception):
    def __init__(self, code: str, status_code: int):
        self.code = code
        self.status_code = status_code
        super().__init__(code)


@dataclass(frozen=True)
class AuthSettings:
    jwks_url: str
    issuer: str
    audience: str
    session_verify_url: str
    internal_secret: str
    request_timeout_seconds: float = 2.0


@dataclass(frozen=True)
class AuthenticatedPrincipal:
    user_id: str
    session_id: str


JwksLoader = Callable[[], Awaitable[dict[str, Any]]]
SessionChecker = Callable[[str, str], Awaitable[bool]]
RevocationChecker = Callable[[str, str], bool]


class AuthVerifier:
    def __init__(
        self,
        settings: AuthSettings,
        *,
        jwks_loader: JwksLoader | None = None,
        active_session_checker: SessionChecker | None = None,
        revocation_checker: RevocationChecker | None = None,
        cache_seconds: float = 300.0,
        refresh_cooldown_seconds: float = 30.0,
    ):
        self.settings = settings
        self.jwks_loader = jwks_loader or self._load_jwks
        self.active_session_checker = active_session_checker or self._check_active_session
        self.revocation_checker = revocation_checker or (lambda _user_id, _session_id: False)
        self.cache_seconds = cache_seconds
        self.refresh_cooldown_seconds = refresh_cooldown_seconds
        self._keys: dict[str, Any] = {}
        self._loaded_at = 0.0
        self._last_unknown_kid_refresh = float("-inf")
        self._last_unknown_kid_refresh_failed = False
        self._last_jwks_refresh_attempt = float("-inf")
        self._jwks_lock = asyncio.Lock()

    async def authenticate(self, token: str) -> AuthenticatedPrincipal:
        try:
            header = jwt.get_unverified_header(token)
        except jwt.PyJWTError as exc:
            raise AuthError("invalid_token", 401) from exc
        kid = header.get("kid")
        if header.get("alg") != "EdDSA" or not isinstance(kid, str) or not kid:
            raise AuthError("invalid_token", 401)

        key = await self._signing_key(kid)
        try:
            claims = jwt.decode(
                token,
                key,
                algorithms=["EdDSA"],
                issuer=self.settings.issuer,
                audience=self.settings.audience,
                options={"require": ["exp", "iat", "iss", "aud", "sub", "sid"]},
                leeway=0,
            )
        except jwt.PyJWTError as exc:
            raise AuthError("invalid_token", 401) from exc

        if claims.get("aud") != self.settings.audience:
            raise AuthError("invalid_token", 401)
        user_id, session_id = claims.get("sub"), claims.get("sid")
        issued_at, expires_at = claims.get("iat"), claims.get("exp")
        if (
            not isinstance(user_id, str)
            or not user_id
            or not isinstance(session_id, str)
            or not session_id
            or not isinstance(issued_at, (int, float))
            or not isinstance(expires_at, (int, float))
            or expires_at <= issued_at
            or expires_at - issued_at > 300
        ):
            raise AuthError("invalid_token", 401)

        if self.revocation_checker(user_id, session_id):
            raise AuthError("inactive_session", 401)
        try:
            active = await self.active_session_checker(user_id, session_id)
        except Exception as exc:
            raise AuthError("auth_state_unavailable", 503) from exc
        if active is not True:
            raise AuthError("inactive_session", 401)
        return AuthenticatedPrincipal(user_id=user_id, session_id=session_id)

    async def _signing_key(self, kid: str) -> Any:
        fresh = self._keys and time.monotonic() - self._loaded_at < self.cache_seconds
        if fresh:
            if kid in self._keys:
                return self._keys[kid]
            await self._refresh_for_unknown_kid(kid)
            if kid in self._keys:
                return self._keys[kid]
            raise AuthError("invalid_token", 401)
        await self._refresh_jwks()
        if kid in self._keys:
            return self._keys[kid]
        raise AuthError("invalid_token", 401)

    async def _refresh_jwks(self) -> None:
        async with self._jwks_lock:
            now = time.monotonic()
            if self._keys and now - self._loaded_at < self.cache_seconds:
                return
            if now - self._last_jwks_refresh_attempt < self.refresh_cooldown_seconds:
                raise AuthError("jwks_unavailable", 503)
            self._last_jwks_refresh_attempt = now
            await self._load_and_cache_jwks()

    async def _refresh_for_unknown_kid(self, kid: str) -> None:
        async with self._jwks_lock:
            if kid in self._keys:
                return
            now = time.monotonic()
            if now - self._last_unknown_kid_refresh < self.refresh_cooldown_seconds:
                if self._last_unknown_kid_refresh_failed:
                    raise AuthError("jwks_unavailable", 503)
                raise AuthError("invalid_token", 401)
            self._last_unknown_kid_refresh = now
            try:
                await self._load_and_cache_jwks()
            except AuthError:
                self._last_unknown_kid_refresh_failed = True
                raise
            self._last_unknown_kid_refresh_failed = False

    async def _load_and_cache_jwks(self) -> None:
        try:
            document = await self.jwks_loader()
            entries = document.get("keys") if isinstance(document, dict) else None
            if not isinstance(entries, list):
                raise ValueError("invalid JWKS")
            keys: dict[str, Any] = {}
            for entry in entries:
                if (
                    not isinstance(entry, dict)
                    or entry.get("kty") != "OKP"
                    or entry.get("crv") != "Ed25519"
                    or entry.get("use", "sig") != "sig"
                    or entry.get("alg", "EdDSA") != "EdDSA"
                    or not isinstance(entry.get("kid"), str)
                ):
                    continue
                keys[entry["kid"]] = jwt.PyJWK.from_dict(entry, algorithm="EdDSA").key
            if not keys:
                raise ValueError("no trusted signing keys")
        except AuthError:
            raise
        except Exception as exc:
            raise AuthError("jwks_unavailable", 503) from exc
        self._keys = keys
        self._loaded_at = time.monotonic()

    async def _load_jwks(self) -> dict[str, Any]:
        async with httpx.AsyncClient(timeout=self.settings.request_timeout_seconds) as client:
            response = await client.get(self.settings.jwks_url)
        if response.status_code != 200:
            raise ValueError("JWKS request failed")
        return response.json()

    async def _check_active_session(self, user_id: str, session_id: str) -> bool:
        async with httpx.AsyncClient(timeout=self.settings.request_timeout_seconds) as client:
            response = await client.post(
                self.settings.session_verify_url,
                headers={"X-FixKarier-Internal-Secret": self.settings.internal_secret},
                json={"userId": user_id, "sessionId": session_id},
            )
        if response.status_code != 200:
            raise ValueError("active-session verification failed")
        payload = response.json()
        if not isinstance(payload, dict) or not isinstance(payload.get("active"), bool):
            raise ValueError("invalid active-session response")
        return payload["active"]


_bearer = HTTPBearer(auto_error=False)


async def require_authenticated_user(
    request: Request,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> AuthenticatedPrincipal:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=401, detail={"code": "invalid_token"})
    verifier: AuthVerifier | None = getattr(request.app.state, "auth_verifier", None)
    if verifier is None:
        raise HTTPException(status_code=503, detail={"code": "auth_state_unavailable"})
    try:
        return await verifier.authenticate(credentials.credentials)
    except AuthError as exc:
        raise HTTPException(status_code=exc.status_code, detail={"code": exc.code}) from exc
