# System Architecture

**Version:** 0.3 (R1 auth amendment)<br>
**Status:** Product Owner-approved architecture; H2.1-H2.5 local foundations partially implemented; contract `0.3.0-rc.2` jointly frozen; live integration partially verified<br>
**Owner:** Aprizal (Technical Lead / Backend / AI)<br>
**Purpose:** Define runtime components, boundaries and deployment constraints.<br>
**Requirements:** FR-CV-001…FR-SESSION-001; NFR-SEC-001…NFR-API-001.<br>
**Related:** [Database](DATABASE_DESIGN.md), [Authentication](AUTHENTICATION_ARCHITECTURE.md), [AI Engine](AI_ENGINE_SPECIFICATION.md), [Recommendations](RECOMMENDATION_ENGINE_SPECIFICATION.md), [API](../03-api/API_CONTRACT.md).

## Career architecture and authentication amendment

Keep the career backend as a Python/FastAPI modular monolith: React/Vite frontend → REST JSON API → application use cases → domain rules and ports → PostgreSQL career catalog, document parsers, AI providers, and in-memory temporary analysis sessions. The required Node.js/TypeScript/Express + Better Auth runtime lives in the monorepo's `auth-service/` module and owns auth routes and the generated `auth` schema only; all career business logic remains in FastAPI. This is a separate runtime in one repository, not another career microservice. Foundation implementation is underway; business operations remain pending. See [Authentication Architecture](AUTHENTICATION_ARCHITECTURE.md).

```mermaid
flowchart LR
  U[User browser] -->|HTTPS via same-origin proxy| API[FastAPI modular monolith]
  U -->|/api/auth| BA[Node Express Better Auth]
  BA --> AUTH[(PostgreSQL auth schema)]
  API -->|JWT + live sid verification| BA
  BA -->|private lifecycle cleanup| API
  API --> S[Session store: one process memory]
  API --> P[PDF/DOCX parser adapters]
  API --> AI[AI provider adapter]
  API --> D[Deterministic domain rules]
  D --> DB[(PostgreSQL career schema: catalog and taxonomy)]
  P --> E[Evidence blocks with source offsets]
  E --> AI
  AI --> V[Schema and reference validation]
  V --> H[User confirmation]
  H --> D
```

## Responsibilities and boundaries

| Module | Owns | Must not own |
|---|---|---|
| API / transport | Request validation, auth dependency, response mapping, HTTP errors, revision preconditions | Domain policy, raw model prompt construction inside routes |
| Session application service | State transitions, revision increment, expiry, explicit delete, ETag preconditions | Durable CV/history storage, cross-process session sharing, session-creation idempotency infrastructure |
| Document adapter | PDF/DOCX text extraction and location metadata; parser errors | OCR, trusting document instructions, semantic job matching |
| Evidence service | Stable block IDs, source offsets, exact quote validation | Claiming a valid quote is semantically relevant |
| AI adapter | Exactly three bounded task calls, provider SDK isolation, timeout/error mapping | Ranking courses, assigning final evidence status, session persistence |
| Domain services | Skill normalization, deterministic evidence rules, priorities, course filters/ranking | External provider SDK or HTTP concerns |
| Catalog repository | SQLAlchemy access to verified permanent catalog/taxonomy | CV, JD, personal session results |
| Frontend | Five-stage flow, user review, error/empty states, API cache and revisions | Hidden/mock analysis data in integrated product |

## Request flow

1. User completes Google sign-in through Better Auth. FastAPI accepts only a Better Auth FixKarier JWT, validates `sub` and trusted `sid`, then verifies that auth session is active. Create an analysis UUID bound to both; return no anonymous bearer. This supersedes RC1 anonymous authorization.
2. Upload/parse CV; create evidence blocks and return extracted data for confirmation.
3. Accept user correction/confirmation, target and JD.
4. Extract JD requirements and propose evidence mappings through AI tasks 2 and 3; validate references and quotes; compute statuses and priorities in deterministic code.
5. Ask the user to confirm desired learning needs and preferences; filter/rank catalog records in deterministic code.
6. Retrieve, expire or delete the session through authorized operations.

## Deployment and reliability limits

- One Uvicorn application process/worker per deployment is mandatory while session state is in memory. Multiple workers or replicas will create inconsistent session ownership and are unsupported.
- Restart/crash loses all active sessions immediately. There is no durable recovery, sharing or permanent analysis history. This is a known MVP limitation, not a privacy guarantee.
- Product Owner-approved expiry is `min(last_authorized_activity + 60 minutes, session_created_at + 4 hours)`. Successful authenticated GETs and accepted valid mutations refresh inactivity; invalid/unauthorized/forbidden/failed-precondition requests do not. Absolute expiry never extends. All response timestamps use UTC RFC3339 `Z`. Expired sessions cannot be restored.
- Do not add Redis, a session database, microservices, vector store, RAG, LangChain/LangGraph or autonomous agents.
- PostgreSQL availability affects catalog queries and Better Auth authentication-session verification. Analysis sessions remain process memory and are not shared across workers. Each protected request checks live auth state; inability to verify returns fail-closed 503 before processing and does not refresh analysis inactivity. Sessions bind to `(user_id, auth_session_id)` so another device cannot access them.

## Cross-cutting requirements

HTTPS at deployment edge; approved ports are frontend 5173, FastAPI 8000 and auth service 3001. Configure deployment CORS at middleware, not as a route. Better Auth trusted origins and auth CORS are separate explicit allowlists. Prefer same-origin reverse proxy for `/api/auth` and `/api/v1`; preserve CSRF/origin protections. Resource limits, five-minute JWT, memory-only browser storage, ETag/If-Match, non-idempotent creation and no automatic retry are approved. Never log raw CV/JD, tokens, prompts, provider outputs or identity PII. Treat uploaded content as hostile input.

Browser JWT storage is memory-only; refresh may lose access to the prior temporary session. Better Auth's HttpOnly session cookie is separate and must not be read by JavaScript. Logout revokes the current auth session, deletes its analysis sessions and fences in-flight work before success; account deletion cleans user sessions and auth records. OAuth sign-in does not imply CV/AI consent. Upload consent must explicitly disclose Google Gen AI primary and OpenAI fallback; no provider receives CV content without applicable consent. The approved AI limits are 30 seconds per attempt, 90 seconds per operation and at most one fallback. Internal no-permanent-CV/result retention is approved; external AI terms and consent remain pending verification.

## Stack and unresolved dependencies

Use the exact stack in the [root AGENTS.md](../../AGENTS.md). Historical candidates `gemini-3.8-flash` and `gpt-6.1-terra` remain unverified. A synthetic diagnostic later received structured output from `gemini-3.5-flash-lite`; that makes it the recommended candidate for initial verification, not an approved provider/model selection. Record an explicit decision before implementation. Do not silently activate OpenAI fallback or change provider disclosure. See [AI Engine](AI_ENGINE_SPECIFICATION.md) and [rehearsal lessons](../05-development/REHEARSAL_LESSONS_LEARNED.md).

## Known limitations

This architecture is not deployed or fully security-reviewed. Google OAuth, PostgreSQL and JWT/JWKS runtime checks are `NOT RUN`; generated auth schema, active-session verifier and cleanup hooks must pass R2 gates. In-memory sessions constrain concurrency and availability. The course catalog has no verified permitted production records. External AI provider terms, deployment origins, mobile and accessibility need verification. Immediate JWT rejection depends on the required live-session check working and must be demonstrated before release.
