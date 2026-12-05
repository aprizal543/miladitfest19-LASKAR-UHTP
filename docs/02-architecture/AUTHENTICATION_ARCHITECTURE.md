# Authentication Architecture

**Version:** 0.2 (R1 contract candidate 0.3.0-rc.2)<br>
**Status:** Product Owner-approved auth scope; Neon migrations and pooled JWKS verified; Google OAuth and authenticated JWT/session interoperability pending owner login<br>
**Owner:** Aprizal (Backend / Security); Khairul Anuar (Frontend); shared integration review<br>
**Purpose:** Define the approved authentication boundary and the implementation gates needed to enforce it.<br>
**Requirements:** FR-AUTH-001, FR-AUTH-002, FR-PRIV-001, FR-SESSION-001, NFR-SEC-001.<br>
**Related:** [System architecture](SYSTEM_ARCHITECTURE.md), [Database](DATABASE_DESIGN.md), [API contract](../03-api/API_CONTRACT.md), [OpenAPI candidate](../03-api/openapi-contract.yaml), [Frontend handoff](../04-design/FRONTEND_HANDOFF.md), [Decision log](../05-development/DECISION_LOG.md), [QA plan](../06-quality/QA_TEST_PLAN.md).

## Approved scope and status

On 2026-12-03 the Product Owner approved Better Auth as mandatory, Google as the only OAuth provider, OAuth before CV upload for rehearsal and target official MVP, and replacing anonymous analysis authorization with Better Auth JWT/JWKS. The six FastAPI operations require a FixKarier JWT and active authentication session; the anonymous analysis bearer is **SUPERSEDED** and must not remain as a fallback. H2.5 adds offline Better Auth configuration, a private live-session lookup, FastAPI JWT/JWKS verification, and fail-closed lifecycle callback foundations. Their runtime behavior must pass R2 gates. API version `0.3.0-rc.2` is Product Owner approved and awaits Khairul's review and joint contract freeze. PostgreSQL, Google OAuth, and cross-runtime runtime verification have not been performed.

OAuth is an additional login gate outside the five-stage CV workflow. It does not change that workflow or authorize CV/AI processing. No email/password, other providers, roles, or unrelated account features are in scope.

## Verified Better Auth capabilities

Research against official documentation checked on 2026-12-03:

| Verified fact | Source |
|---|---|
| Better Auth offers a React client (`createAuthClient`, `useSession`) and documents Express integration with a catch-all `/api/auth/*` handler. The Express integration is ESM-oriented. | [React client](https://better-auth.com/docs/concepts/client), [Express integration](https://better-auth.com/docs/integrations/express) |
| PostgreSQL is supported. Better Auth provides schema generation/migration guidance; generated auth tables and plugin tables depend on the pinned configuration. | [PostgreSQL adapter](https://better-auth.com/docs/adapters/postgresql), [database](https://better-auth.com/docs/concepts/database), [installation](https://better-auth.com/docs/installation) |
| Google sign-in is supported. The docs expose scope configuration; least-privilege settings must be set and checked against the pinned version. | [Google authentication](https://better-auth.com/docs/authentication/google) |
| The JWT plugin exposes a token endpoint and JWKS and complements the cookie session. Default signing is EdDSA/Ed25519, default expiry is 15 minutes, and key rotation requires configuration. | [JWT plugin](https://better-auth.com/docs/plugins/jwt) |
| The plugin supports a custom payload callback receiving both user and session; its documented type permits deriving a stable session claim from `session.id`. The exact issued claim must be verified in R2. | [JWT plugin types](https://github.com/better-auth/better-auth/blob/main/packages/better-auth/src/plugins/jwt/types.ts) |
| Better Auth's default server-side session expires after 7 days; use can refresh expiry after `updateAge`. Both `expiresIn` and refresh behavior are configurable, so FixKarier must configure and verify the approved 7-day lifetime explicitly. | [Session management](https://better-auth.com/docs/concepts/session-management) |
| Server-side sessions can be queried and revoked. Better Auth documents `databaseHooks.session.delete.before` and `databaseHooks.user.delete.before`; a before hook can stop deletion. Cookie-cache settings can delay revocation visibility; they are not suitable as the sole immediate-revocation check. | [Session management](https://better-auth.com/docs/concepts/session-management), [database hooks](https://better-auth.com/docs/concepts/database) |
| User deletion is disabled by default and can be enabled; before-delete hooks can perform cleanup or abort deletion. OAuth account records may include provider token fields; Better Auth does not encrypt OAuth tokens by default, but documents database-hook encryption. | [Users and accounts](https://better-auth.com/docs/concepts/users-accounts), [database hooks](https://better-auth.com/docs/concepts/database) |
| Better Auth documents CSRF/origin protections, trusted origins and HttpOnly/Secure production cookie behavior. | [Security](https://better-auth.com/docs/reference/security), [cookies](https://better-auth.com/docs/concepts/cookies) |
| On 2026-12-03, npm listed `better-auth` 1.7.29 as `latest`; 1.8.0-beta.12 was still beta. This is observed package metadata, not a FixKarier version pin. | [npm versions](https://www.npmjs.com/package/better-auth?activeTab=versions) |

These facts describe library capabilities, not FixKarier runtime evidence. H2.5 pins Better Auth `1.7.29` (matching the current frontend dependency), Node.js `22.x`, Express `5.1.0`, and Python PyJWT `2.x`; TypeScript compilation and offline configuration tests pass. This engineering pin does not represent additional Product Owner or Khairul approval. Generated schema, Google callback, exact JWT claims, active-session hooks, revocation and Python interoperability remain runtime acceptance gates. Do not assume a default `sid` claim, a public revocation endpoint, or that JWT signature validation alone observes logout.

## Component boundary

```mermaid
flowchart LR
  B[React / Vite browser] -->|/api/auth| P[Same-origin proxy]
  B -->|/api/v1| P
  P --> A[Node.js / TypeScript / Express / Better Auth]
  P --> F[Python / FastAPI career monolith]
  A -->|auth schema| DB[(PostgreSQL)]
  F -->|career schema| DB
  F -->|private active-session verification| A
  A -->|logout/account deletion cleanup| F
  A -->|Google OAuth only| G[Google]
  F --> C[Parsing / AI / deterministic career logic]
```

Place the thin authentication service in the monorepo's `auth-service/` module. Better Auth owns authentication endpoints, OAuth callbacks, auth sessions, and `auth` schema migrations. FastAPI in `backend/` retains all career business logic and owns the six `/api/v1` operations. Auth lifecycle coordination is a private service-to-service boundary, never a seventh public business endpoint.

Development ports remain React `5173`, FastAPI `8000`, auth service `3001`. Prefer a same-origin proxy for `/api/auth` and `/api/v1`; deployment must use HTTPS and explicit trusted origins. Do not disable CSRF or origin checks or use unrestricted CORS.

## Credential model and API authorization

Keep these identities separate:

1. **OAuth provider account/token:** Google identity and any provider credentials. Google tokens are never FixKarier API credentials; request only required sign-in scopes and avoid offline access unless a separately approved need emerges.
2. **Better Auth authentication session:** persistent server-side session represented to the browser by Better Auth's HttpOnly cookie. Approved lifetime is 7 days. HTTPS cookies are `HttpOnly` and `Secure`.
3. **FixKarier JWT:** Better Auth JWT-plugin token for FastAPI, lifetime 5 minutes, stored in browser memory only. It is not the cookie and not the Google token.
4. **Career analysis session:** separate UUID object in FastAPI single-process memory, with `owner_user_id` and `auth_session_id`; inactivity 60 minutes, absolute lifetime 4 hours.

The auth service must mint a minimal FixKarier JWT with `sub` identifying the Better Auth user and a trusted `sid` identifying the exact Better Auth authentication session. Implement the custom payload only after confirming the pinned Better Auth API; never trust a client-supplied session ID. JWT settings proposed for the contract are EdDSA only, exact configured issuer and API audience, `exp`, nonempty `sub`, and `sid`. The product-approved 5-minute expiry is binding; algorithm, claim shape and library configuration are implementation verification gates.

For every protected FastAPI request:

1. Verify the JWT signature against the configured JWKS, with an explicit algorithm allowlist, exact issuer/audience, expiry, subject and `sid`. Reject `none`, substitution, Google tokens, cookies and the superseded anonymous bearer.
2. Resolve unknown `kid` by one refresh from the fixed trusted JWKS URL. Cache keys for a bounded interval; rotate with overlap covering token lifetime and cache age. Never follow token-supplied key URLs. If the key cannot be verified, fail closed (`503` when the trusted key service is unavailable; `401` for invalid credentials).
3. Ask the auth service's private active-session verifier to confirm that `sid` is active and belongs to `sub`. Do not positively cache active status. This required private interface is a FixKarier integration proposal, not a Better Auth endpoint; R2 must prove its lookup reflects server-side revocation on every request.
4. For an analysis-session route, require both `owner_user_id == sub` and `auth_session_id == sid`. Otherwise return non-disclosing `404 session_not_found`, without ETag or data. This binds a career session to the login/device that created it; another active device must create its own analysis session.

Missing/invalid/expired JWT, inactive `sid`, or subject/session mismatch returns `401`. A valid authenticated user denied by a separate policy gets `403`. A different owner/session gets `404`. If active-session state cannot be verified, return `503 auth_state_unavailable`, do not process or mutate career data, and do not refresh analysis inactivity. Public `GET /health` is the sole unauthenticated route. `ETag`/`If-Match` continues to govern content revision independently of authentication/session expiry.

## Logout, revocation and account deletion

JWT verification alone cannot enforce immediate logout. The R2 implementation must make Better Auth session validity a per-request authorization condition:

- Configure a trusted `sid` claim from the authenticated Better Auth session ID and bind each analysis session to that `sid` and user ID.
- Before Better Auth deletes/revokes an auth session, a project-owned lifecycle callback must synchronously invalidate that `sid` in FastAPI: mark it revoked, remove all its in-memory analysis sessions, and fence any in-flight work. If FastAPI cleanup cannot be confirmed, abort logout/revocation and report failure; do not claim logout succeeded. The verifier must also confirm the Better Auth session remains active so deleted DB sessions reject the JWT even if a cleanup callback was missed.
- On logout, revoke only the current Better Auth session. Other-device sessions remain active. Each device has a distinct `sid`; its analysis sessions are not shared across devices. A user may separately revoke another auth session through Better Auth's documented session-management flow, which must use the same lifecycle cleanup.
- On account deletion, a Better Auth user-deletion hook must first purge all of that user's in-memory analysis sessions and fence work, then allow deletion of user, authentication sessions, OAuth account links and any retained provider credentials. If cleanup cannot be confirmed, abort account deletion and surface failure. The exact hook coverage and transaction ordering are R2 gates.
- In-flight analysis/recommendation work checks session existence, active `sid`, owner, captured content revision and current analysis revision before publishing or returning results. Deleted/revoked/stale work is discarded and cannot recreate session state.
- Browser logout clears memory token and query cache and Better Auth cookie session is terminated only after server-side revocation/cleanup succeeds. Already-issued JWTs remain cryptographically valid until expiry but FastAPI rejects them immediately through active-session verification. If verification is unavailable, fail closed. Never promise instant revocation until this behavior is demonstrated in runtime tests.

Better Auth documents session deletion hooks and active session APIs, but does not guarantee this FastAPI callback, custom `sid`, hook coverage for every revocation path, or atomicity across runtimes. Implement and test an idempotent private callback/verification mechanism in R2. If the hook cannot fail closed or the per-request live check cannot be made reliable, this is a genuine implementation blocker for protected API release; do not weaken the approved logout requirement.

## Database and privacy boundary

Use PostgreSQL schemas `auth` and `career`. Better Auth owns generated `auth` schema migrations. SQLAlchemy 2.x/Alembic own `career`; preserve only `course_providers`, `courses`, `skills`, `skill_aliases`, and `course_skills` as permanent career catalog tables. Do not hand-invent Better Auth tables or let either migration tool alter the other's schema. Analysis sessions stay in single-worker memory and carry owner and auth-session identifiers; no CV, extracted personal data, job description or analysis-result table/history is allowed.

Internal retention policy is Product Owner approved: retain only necessary identity and auth records; no permanent CV or analysis results; logout deletes associated analysis sessions; account deletion removes/cleans account, auth and analysis-session data under the approved retention rules. Better Auth's session schema may include IP address and user-agent metadata; inspect actual generated schema/population and minimize or disable such fields where supported and unnecessary. Minimize OAuth scopes and provider fields/tokens; avoid requesting or retaining refresh tokens unless technically necessary for approved sign-in. Better Auth does not encrypt OAuth tokens by default; do not retain unnecessary tokens, and use supported database-hook encryption if a token must be retained. Do not log identity tokens, session IDs/tokens, documents, prompts, AI outputs or personal data.

OAuth consent does not grant consent for CV parsing or external AI processing. Upload requires the separate explicit boolean processing consent and named provider disclosure. External AI provider retention terms, data processing terms and applicable consent remain `PENDING_VERIFICATION`; use synthetic CV/JD documents in rehearsal until those conditions are satisfied. Internal deletion does not establish deletion by an external AI provider.

## Frontend and deployment requirements

Use the Better Auth React client for Google sign-in and auth-session state. Require authenticated state before dashboard upload. Show minimal user display name/avatar and logout/account-deletion controls; preserve Swiss Light Precision and the five-stage workflow. No login/mobile mockup is approved. Keep the FixKarier JWT in memory only: no localStorage, sessionStorage, persistent JWT cookie, URL, logs or analytics. Refresh may lose the JWT; reacquire it through a still-valid Better Auth session. An expired auth session requires sign-in again. Preserve `HttpOnly`/`Secure` auth cookies; JavaScript never reads them.

Configure exact Better Auth base URL, Google callback URI and trusted origins for local and deployment environments. With the same-origin development proxy, the expected callback is `http://localhost:5173/api/auth/callback/google`; if auth is exposed on a separate origin, register the exact Better Auth callback URL for that deployment instead. Production uses the exact HTTPS public callback URI. Development defaults are `http://localhost:5173`, FastAPI `:8000`, auth service `:3001`. Keep CSRF/origin checks enabled. Business API CORS allows only explicitly trusted origins, methods `GET, POST, PUT, DELETE, OPTIONS`, request headers `Authorization, Content-Type, If-Match`, and exposes `ETag, Retry-After, X-Request-ID`.

Candidate server-side configuration names are `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DATABASE_URL`, `BETTER_AUTH_JWT_ISSUER`, `BETTER_AUTH_JWT_AUDIENCE`, `BETTER_AUTH_JWKS_URL`, and `TRUSTED_ORIGINS`. These are environment/secret-manager inputs, not fixed deployment facts. Auth secrets and Google credentials must never enter frontend `VITE_*`, docs, source control, logs or browser bundles. Confirm a suitable secret manager and local development handling during R2.

## R2 acceptance gates

- Pin compatible stable Better Auth, Node.js, TypeScript, Express and verifier versions; set `expiresIn` to the approved 7 days and explicitly configure/test session refresh behavior; confirm five-minute JWT configuration.
- Generate and review auth/JWKS schema for the configured plugins in `auth`; verify migration ownership and PostgreSQL schema targeting.
- Prove Google-only callback, minimal scopes, cookie flags, CSRF and trusted-origin behavior.
- Prove issued JWT `iss`, `aud`, `sub`, `sid`, `exp`, EdDSA signature, JWKS discovery/cache/rotation, Python verification and failure statuses.
- Prove every JWT request checks a live Better Auth session, logout and multi-device revocation immediately deny old JWTs, and auth-service failure returns fail-closed 503.
- Prove lifecycle hooks synchronously and idempotently purge associated in-memory sessions, fence in-flight work, and fail deletion/logout when cleanup cannot be confirmed.
- Prove account deletion cleanup, minimal session metadata/provider-token retention, encryption for any retained OAuth tokens, no sensitive logs, and synthetic-only CV/AI rehearsal until external provider terms and consent are cleared.

These are runtime acceptance gates, not unresolved product decisions. PostgreSQL auth migration and pooled JWKS access were verified on nonproduction branches. Live Google OAuth, authenticated JWT/session interoperability, and complete security acceptance tests remain pending owner login and further verification.

## Sources

Official Better Auth sources checked 2026-12-03: [overview](https://better-auth.com/docs), [installation](https://better-auth.com/docs/installation), [Express](https://better-auth.com/docs/integrations/express), [PostgreSQL](https://better-auth.com/docs/adapters/postgresql), [Google](https://better-auth.com/docs/authentication/google), [JWT plugin](https://better-auth.com/docs/plugins/jwt), [session management](https://better-auth.com/docs/concepts/session-management), [database hooks](https://better-auth.com/docs/concepts/database), [cookies](https://better-auth.com/docs/concepts/cookies), [security](https://better-auth.com/docs/reference/security), [user and account lifecycle](https://better-auth.com/docs/concepts/users-accounts), [JWT payload type](https://github.com/better-auth/better-auth/blob/main/packages/better-auth/src/plugins/jwt/types.ts), [npm versions](https://www.npmjs.com/package/better-auth?activeTab=versions). Recheck stable package metadata before pinning.
