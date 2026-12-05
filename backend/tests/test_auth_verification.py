import asyncio
from datetime import UTC, datetime, timedelta

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from app.auth.verification import AuthError, AuthSettings, AuthVerifier

ISSUER = "http://localhost:3001"
AUDIENCE = "fixkarier-api"


def make_keypair():
    private_key = Ed25519PrivateKey.generate()
    public_jwk = jwt.algorithms.OKPAlgorithm.to_jwk(private_key.public_key(), as_dict=True)
    public_jwk.update({"kid": "key-1", "use": "sig", "alg": "EdDSA"})
    return private_key, public_jwk


def make_token(private_key, *, issuer=ISSUER, audience=AUDIENCE, lifetime=300, kid="key-1"):
    now = datetime.now(UTC)
    claims = {
        "iss": issuer,
        "aud": audience,
        "sub": "user-123",
        "sid": "session-456",
        "iat": now,
        "exp": now + timedelta(seconds=lifetime),
    }
    return jwt.encode(claims, private_key, algorithm="EdDSA", headers={"kid": kid})


def build_verifier(public_jwk, *, active=True, loader=None, checker=None):
    async def load_jwks():
        if loader:
            return await loader()
        return {"keys": [public_jwk]}

    async def check_session(user_id, session_id):
        if checker:
            return await checker(user_id, session_id)
        return active

    settings = AuthSettings(
        jwks_url=f"{ISSUER}/api/auth/jwks",
        issuer=ISSUER,
        audience=AUDIENCE,
        session_verify_url=f"{ISSUER}/internal/v1/sessions/verify",
        internal_secret="synthetic-internal-secret-value",
    )
    return AuthVerifier(settings, jwks_loader=load_jwks, active_session_checker=check_session)


def test_verifier_accepts_valid_fixkarier_jwt_and_checks_active_session():
    private_key, public_jwk = make_keypair()
    calls = []

    async def check_session(user_id, session_id):
        calls.append((user_id, session_id))
        return True

    verifier = build_verifier(public_jwk, checker=check_session)
    token = make_token(private_key)
    principal = asyncio.run(verifier.authenticate(token))
    asyncio.run(verifier.authenticate(token))
    assert (principal.user_id, principal.session_id) == ("user-123", "session-456")
    assert calls == [("user-123", "session-456"), ("user-123", "session-456")]


@pytest.mark.parametrize(
    "token_options",
    [
        {"issuer": "https://untrusted.example"},
        {"audience": "another-api"},
        {"lifetime": -1},
        {"lifetime": 301},
    ],
)
def test_verifier_rejects_invalid_claims_and_expiry(token_options):
    private_key, public_jwk = make_keypair()
    verifier = build_verifier(public_jwk)
    token = make_token(private_key, **token_options)
    with pytest.raises(AuthError) as error:
        asyncio.run(verifier.authenticate(token))
    assert error.value.status_code == 401


def test_verifier_rejects_inactive_auth_session():
    private_key, public_jwk = make_keypair()
    verifier = build_verifier(public_jwk, active=False)
    with pytest.raises(AuthError) as error:
        asyncio.run(verifier.authenticate(make_token(private_key)))
    assert error.value.status_code == 401


def test_verifier_refreshes_unknown_key_once_then_rejects():
    private_key, public_jwk = make_keypair()
    calls = 0

    async def load_jwks():
        nonlocal calls
        calls += 1
        return {"keys": [public_jwk]}

    verifier = build_verifier(public_jwk, loader=load_jwks)
    asyncio.run(verifier.authenticate(make_token(private_key)))
    token = make_token(private_key, kid="unknown-key")
    with pytest.raises(AuthError) as error:
        asyncio.run(verifier.authenticate(token))
    assert error.value.status_code == 401
    assert calls == 2


def test_verifier_bounds_repeated_unknown_kid_refreshes():
    private_key, public_jwk = make_keypair()
    calls = 0

    async def load_jwks():
        nonlocal calls
        calls += 1
        return {"keys": [public_jwk]}

    verifier = build_verifier(public_jwk, loader=load_jwks)
    asyncio.run(verifier.authenticate(make_token(private_key)))
    for unknown_kid in ("unknown-a", "unknown-b", "unknown-a"):
        with pytest.raises(AuthError) as error:
            asyncio.run(verifier.authenticate(make_token(private_key, kid=unknown_kid)))
        assert error.value.status_code == 401
    assert calls == 2


def test_verifier_fails_closed_when_jwks_is_unavailable():
    private_key, public_jwk = make_keypair()

    async def unavailable():
        raise OSError("synthetic transport failure")

    verifier = build_verifier(public_jwk, loader=unavailable)
    with pytest.raises(AuthError) as error:
        asyncio.run(verifier.authenticate(make_token(private_key)))
    assert error.value.status_code == 503
    assert "synthetic transport failure" not in str(error.value)


def test_verifier_bounds_repeated_jwks_requests_after_refresh_failure():
    private_key, _public_jwk = make_keypair()
    calls = 0

    async def unavailable():
        nonlocal calls
        calls += 1
        raise OSError("synthetic transport failure")

    verifier = build_verifier({}, loader=unavailable)
    for _ in range(3):
        with pytest.raises(AuthError) as error:
            asyncio.run(verifier.authenticate(make_token(private_key)))
        assert error.value.status_code == 503
    assert calls == 1


def test_verifier_fails_closed_when_live_session_check_is_unavailable():
    private_key, public_jwk = make_keypair()

    async def unavailable(_user_id, _session_id):
        raise OSError("synthetic transport failure")

    verifier = build_verifier(public_jwk, checker=unavailable)
    with pytest.raises(AuthError) as error:
        asyncio.run(verifier.authenticate(make_token(private_key)))
    assert error.value.status_code == 503
