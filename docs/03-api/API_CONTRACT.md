# API Contract

**Version:** 0.3.0-rc.2<br>
**Status:** Jointly frozen `0.3.0-rc.2`; implementation and runtime verification remain in progress<br>
**Owner:** Aprizal (Backend); Khairul Anuar (Frontend); joint contract coordination<br>
**Purpose:** Contract-first FastAPI business API; approved security model uses Better Auth JWTs and user/auth-session-owned temporary sessions.<br>
**Requirements:** FR-CV-001/002, FR-JOB-001, FR-SKILL-001…003, FR-CV-003, FR-COURSE-001/002/003, FR-PRIV-001, FR-SESSION-001.<br>
**Related:** [OpenAPI release candidate](openapi-contract.yaml), [SRS](../01-product/SRS.md), [Architecture](../02-architecture/SYSTEM_ARCHITECTURE.md), [Authentication Architecture](../02-architecture/AUTHENTICATION_ARCHITECTURE.md).

## Status and rules

Contract `0.3.0-rc.2` was approved by the Product Owner on 2026-12-03 and Khairul's approval of the same version is recorded in FE3 in the development log. Aprizal recorded the joint freeze on 2026-12-05 after confirming the YAML version and semantics remained unchanged. This records existing approvals; it does not create a new approval for either reviewer. The contract is frozen for implementation and client generation; implementation and runtime verification remain in progress. The YAML is machine-readable; update prose and YAML together. Better Auth-managed `/api/auth/*` endpoints are outside this FastAPI OpenAPI surface; do not invent their schemas here.

Paths include the full `/api/v1` prefix. Requests and JSON responses use UTF-8; CV upload is multipart. `revision` is a monotonic session-content revision. A strong `ETag` is an opaque validator for the complete session representation, including its effective expiry timestamp; it may change after an authorized GET refreshes inactivity even if `revision` does not. Every mutation after creation requires the latest ETag in `If-Match`; a mismatch returns `412 revision_conflict`, current `revision`, and current ETag, with no mutation. Do not derive or construct ETags from the integer revision. Creation has no `If-Match` or idempotency header and is intentionally non-idempotent.

All six business operations require `Authorization: Bearer <FixKarier JWT>`. Validate signature and allowlisted algorithm, issuer, audience, expiry, subject and trusted `sid`, then verify live active auth-session state per request. Bind each analysis session to both `sub` and `sid`; another owner/device receives non-disclosing 404. Missing/invalid/expired/revoked JWT returns 401; if auth state cannot be verified, fail closed with 503. Never accept Google provider tokens, Better Auth cookies or the superseded anonymous bearer. `POST /sessions` returns a UUID and no bearer secret. The browser stores the JWT in memory only; the separate Better Auth cookie is HttpOnly and Secure under HTTPS. Refresh may lose API token access and requires reacquisition through a valid auth session or sign-in.

Approved defaults include parser limits above, 60-minute inactivity, 4-hour absolute analysis lifetime, single-worker memory, five-minute memory-only API JWT, 7-day auth session, ETag/If-Match, non-idempotent creation/no automatic retry, AI 30-second per attempt/90-second operation/one consented fallback, ports 5173/8000/3001 and Plus Jakarta Sans. These are Product Owner approvals, not team sign-off or runtime verification. Internal no-permanent-CV/result policy is approved; external AI terms remain pending.

Product Owner approved the following limits on 2026-12-03: upload ≤10 MiB; PDF ≤10 pages; decompressed DOCX ≤50 MiB; extracted CV text ≤50,000 characters; job description ≤15,000 characters. Enforce before expensive parsing/model calls. They are approved defaults, not measured capacity guarantees. Do not persist CV/result data; external AI-provider retention remains unverified.

## Operations

| Method and path | Purpose | Success |
|---|---|---|
| `POST /api/v1/sessions` | Create temporary analysis session for the authenticated user and `sid` | `201`; `session_id`, `revision=0`, effective expiry, `created` state; no analysis bearer |
| `GET /api/v1/sessions/{session_id}` | Retrieve current state/profile/analysis/recommendations and poll analysis | `200`; current revision/state; `ETag` |
| `PUT /api/v1/sessions/{session_id}/cv` | Upload/parse CV (multipart) or confirm/correct extracted profile (JSON) | `200`; parsed confirmation data or accepted profile; increments revision |
| `POST /api/v1/sessions/{session_id}/analysis` | Start target/JD analysis; may return while in process | `202`; analysis ID and `analysis_processing`; poll session GET |
| `POST /api/v1/sessions/{session_id}/recommendations` | Filter/rank eligible courses for user-confirmed learning needs | `200`; available list or explicit empty state; increments revision |
| `DELETE /api/v1/sessions/{session_id}` | Delete session and temporary content | `204` |
| `GET /health` | Liveness only; no session token | `200` minimal status |

No separate job, course, account or reference-data operation is added. Better Auth owns auth paths under `/api/auth`; those are not new FastAPI business operations. The six operations cover the five-stage analysis workflow after the OAuth login gate. All six require JWT and active-session checks; `/health` is public.

## Upload and profile confirmation

First `PUT /api/v1/sessions/{session_id}/cv` request is `multipart/form-data` with required `file` and required boolean `consent`. `true` proceeds only after authentication, revision, size/container/signature, page/decompression and parser-limit validation. `false` returns `403 consent_denied`; it must not parse/extract CV content, persist it, mutate the session, or transmit it to an AI provider. Missing consent returns `422 consent_required`; do not process the file. Frontend must disable file submission until the user affirmatively consents. Remove request buffers and any framework-spooled temporary file on denial/error.

Consent copy must identify Google as the primary provider (candidate `gemini-3.8-flash`) and OpenAI as the possible single fallback (candidate `gpt-6.1-terra`), explain that CV/JD text may be sent to the named provider(s), and state the fallback condition. `consent=true` is valid only after the user accepts this disclosed provider set. A fallback may be used only if this consent covers OpenAI; if applicable fallback consent is absent, do not call the fallback and return a safe provider error. A future provider change requires updated disclosure and fresh consent. Provider terms, exact model IDs/access, and privacy conditions remain `PENDING_VERIFICATION`; do not send real CV data until those gates pass.

Apply the owner-approved limits above. Reject scanned/image-only PDF because OCR is excluded. Successful parse returns extracted fields and stable evidence block IDs for review; it does not establish semantic truth.

Second `PUT /api/v1/sessions/{session_id}/cv` uses `application/json` with `If-Match`, `confirmed_profile`, field-level confirmation/correction and removed fact IDs. Fields retain source refs where supported; user-added facts are explicitly `user_provided`. The examples below show the candidate DTO.

## Analysis request and response

Request includes `target_title`, exact `job_description` (≤15,000 characters), optional locale and `If-Match`. Alternative requirement wording is preserved by extraction, not pre-normalized by client. User JD is the only approved MVP source. A request without a non-empty JD returns `422 job_description_required`; no job reference is invented.

Full `AnalysisResult` has `analysis_id`, `analysis_revision`, state, requirements, evidence mappings, development priorities, CV suggestions, `learning_needs[]`, and limitations. `analysis_revision` increments for each accepted analysis and is distinct from the session `revision`. Each `learning_need_id` is generated once and remains stable only within that `analysis_revision`; it is not regenerated during GET or recommendation updates. A new analysis or changed CV/profile invalidates all prior learning-need IDs. Evidence status and requirement reference are mandatory. OR groups are represented once with their alternative skill names and OR group ID.

Learning needs are candidate development prompts, not findings that the user lacks a skill. Initial `confirmation_state` is `pending`. The user may decide `already_mastered` (frontend routes to improve CV evidence), `willing_to_learn` (eligible for course recommendations), `needs_clarification` (ask the user to clarify), or `not_selected` (no course request for that candidate). Missing/insufficient evidence never automatically becomes a confirmed learning need. `supported` mappings do not become learning needs by default.

## Recommendation request and response

Request includes the current `analysis_revision`, one or more `learning_need_decisions`, and preferences. Every ID must belong to the current analysis revision and session; reject unknown, stale, duplicated, or unrelated IDs with `422 invalid_learning_need`. Apply decisions atomically with the recommendation operation. `already_mastered` maps to CV evidence improvement; for an OR group it must identify which alternative skill the user says they have mastered. `willing_to_learn` is the only decision that makes that need eligible for courses. `needs_clarification` and `not_selected` never trigger courses. When changing preferences, resend valid decisions for the active needs; previously stored decisions persist for the current analysis revision.

Only `willing_to_learn` needs are sent to the deterministic catalog filter/ranker. For an OR group, a course matching any one listed alternative may qualify; do not require every alternative. Response includes the current analysis revision and decision states, and is `needs_confirmation`, `no_learning_selected`, `catalog_unavailable`, `no_eligible_course`, or `available`. Every course resolves to a database record with verified title/provider/official URL/skill coverage/difficulty/language/access price/duration/prerequisites and verification metadata. Unknown values remain unknown; a hard filter excludes missing metadata. No numeric rank score is presented as probability or user capability.

## Session state, revision and expiry

States: `created`, `awaiting_cv`, `cv_processing`, `awaiting_cv_confirmation`, `cv_confirmed`, `awaiting_target`, `analysis_processing`, `analysis_ready`, `recommendations_ready`, `expired`, `deleted`. Expired/deleted states are terminal; GET returns no session data and uses `404` (`session_expired` or `session_not_found`).

`revision` is a monotonic session-content/state revision, separate from analysis generation and expiration. Creation starts at revision 0. Each accepted request mutation increments it once; a successfully published asynchronous analysis result is also a server-side state mutation and increments it once after stale-input checks. Reads do not increment it. `analysis_revision` increments for each accepted analysis. It is independent of session revision and remains stable as learning-need decisions/preferences are updated. A changed CV/profile invalidates the current analysis and its learning-need IDs. A new analysis invalidates all IDs from the prior analysis. A background result publishes only while the session exists, its active analysis ID still matches, and its captured CV/profile input snapshot is current. Deleted sessions are never recreated by in-flight work; stale results do not overwrite newer revisions.

Every session response uses UTC RFC3339 timestamps ending in `Z`. `expires_at` is the effective next expiry: `min(last_authorized_activity + inactivity_timeout, session_created_at + absolute_lifetime)`. Successful authenticated GETs and accepted, valid session mutations refresh inactivity. Authentication failures, authenticated policy denials, expired sessions, missing/invalid required fields, consent denial, and failed `If-Match` preconditions do not refresh it. Absolute expiry never extends. Expired sessions cannot be restored. The Product Owner approved 60-minute inactivity and four-hour absolute lifetime on 2026-12-03; this is not a privacy-retention guarantee.

ETag is a strong opaque validator for the complete current session representation, including its effective expiry timestamp; it may change after an authorized GET even when `revision` does not. It is not the numeric revision and must not be constructed from it. Every mutation after creation supplies the exact latest strong ETag in `If-Match` (no weak tag or wildcard). Success returns the new ETag and revision. A mismatch returns `412 revision_conflict`, current revision and current ETag without mutation. DELETE requires the current ETag; `204 No Content` has no response body or ETag. Session storage is single-process memory; restart loses sessions and multi-worker/replica deployment is unsupported. Deletion clears in-memory CV/JD/profile/results and token state.

## Synthetic contract examples

All values are synthetic and validate the candidate schemas. No example contains a real CV or token.

### Session creation response (`SessionCreated`)

```json
{
  "session_id":"8b3e8bb1-6d6a-4f8a-9a43-76bd712a3d12",
  "revision":0,
  "state":"created",
  "expires_at":"2026-12-03T03:00:00Z"
}
```

The response header carries an opaque strong `ETag`, for example `"fk-session-example-01"`. RC1's one-time anonymous token is superseded; the Product Owner-approved RC2 response contains no per-analysis bearer.

### Analysis request (`AnalysisRequest`)

```json
{
  "target_title":"Junior Data Analyst",
  "job_description":"Experience with Power BI or Tableau is preferred.",
  "locale":"id-ID"
}
```

### Multipart CV upload request

```http
PUT /api/v1/sessions/8b3e8bb1-6d6a-4f8a-9a43-76bd712a3d12/cv HTTP/1.1
Authorization: Bearer <FIXKARIER_API_JWT>
If-Match: "fk-session-example-01"
Content-Type: multipart/form-data; boundary=FixKarierBoundary

--FixKarierBoundary
Content-Disposition: form-data; name="consent"

true
--FixKarierBoundary
Content-Disposition: form-data; name="file"; filename="synthetic-cv.pdf"
Content-Type: application/pdf

[synthetic PDF bytes omitted]
--FixKarierBoundary--
```

A missing `consent` field is `422 consent_required`; `consent=false` is `403 consent_denied`. Neither case parses or retains the CV or calls an AI provider. The client must not submit the file before affirmative consent.

### CV confirmation request (`CvConfirmationRequest`)

```json
{
  "confirmed_profile": {
    "facts": [
      {"fact_id":"fact-1","category":"project","text":"Membuat dashboard penjualan","confirmation":"confirmed","evidence_refs":["cv-1"]},
      {"fact_id":"fact-2","category":"skill","text":"Tableau","confirmation":"user_provided","evidence_refs":[]}
    ],
    "evidence_blocks": [
      {"evidence_id":"cv-1","source_type":"cv","location":"page 1, lines 4-5","quote":"Membuat dashboard penjualan untuk proyek kelas."}
    ]
  },
  "removed_fact_ids": []
}
```

### CV confirmation accepted response (`CvUpdateResponse`)

```json
{
  "revision": 2,
  "state": "cv_confirmed",
  "cv_profile": {
    "facts": [
      {"fact_id":"fact-1","category":"project","text":"Membuat dashboard penjualan","confirmation":"confirmed","evidence_refs":["cv-1"]}
    ],
    "evidence_blocks": [
      {"evidence_id":"cv-1","source_type":"cv","location":"page 1, lines 4-5","quote":"Membuat dashboard penjualan untuk proyek kelas."}
    ]
  },
  "message":"Informasi CV dikonfirmasi untuk sesi ini."
}
```

### Full analysis response (`AnalysisResult`)

```json
{
  "analysis_id":"3c1aa5c4-5236-4937-9028-99bd1b6f0ac8",
  "analysis_revision":1,
  "state":"analysis_ready",
  "requirements":[
    {"requirement_id":"req-01","text":"Power BI or Tableau","source_quote":"Experience with Power BI or Tableau is preferred.","importance":"preferred","alternative_group_id":"alt-01","alternative_logic":"or","evidence_refs":["jd-01"]}
  ],
  "evidence_mappings":[
    {"requirement_id":"req-01","evidence_refs":["cv-1"],"validated_quotes":["Membuat dashboard penjualan untuk proyek kelas."],"status":"insufficient","importance":"preferred","action":"clarify","rationale":"CV memuat bukti proyek, tetapi alat yang digunakan belum dinyatakan."}
  ],
  "development_priorities":[
    {"skill_id":null,"skill_label":"Power BI atau Tableau","related_requirement_ids":["req-01"],"action":"clarify","rationale":"Konfirmasi alat yang pernah digunakan."}
  ],
  "cv_suggestions":[
    {"suggestion":"Jelaskan alat yang digunakan pada proyek dashboard jika sesuai dengan pengalaman Anda.","fact_refs":["fact-1"],"rationale":"Memperjelas fakta proyek yang telah dikonfirmasi tanpa menambahkan klaim baru."}
  ],
  "learning_needs":[
    {"learning_need_id":"a7397bf5-7690-46a6-9634-9812b943285e","requirement_id":"req-01","skill_names":["Power BI","Tableau"],"alternative_group_id":"alt-01","alternative_logic":"or","evidence_status":"insufficient","reason":"Bukti menyebut proyek dashboard tetapi tidak menyebut alat; salah satu alternatif dapat memenuhi kebutuhan.","confirmation_state":"pending"}
  ],
  "limitations":["Contoh sintetik; status bukti tidak menyimpulkan kemampuan pengguna."]
}
```

### Recommendation request (`RecommendationRequest`)

```json
{
  "analysis_revision":1,
  "learning_need_decisions":[
    {"learning_need_id":"a7397bf5-7690-46a6-9634-9812b943285e","decision":"willing_to_learn","mastered_skill_name":null}
  ],
  "preferences":{"max_budget":0,"currency":"IDR","language":"id","language_mandatory":false,"max_duration_minutes":240,"duration_mandatory":false,"difficulty":"beginner","difficulty_mandatory":false}
}
```

### Recommendation response (`RecommendationResponse`)

```json
{
  "analysis_revision":1,
  "state":"available",
  "learning_need_confirmations":[{"learning_need_id":"a7397bf5-7690-46a6-9634-9812b943285e","confirmation_state":"willing_to_learn"}],
  "courses":[{"course_id":"2cf9dc43-60e6-4c8a-9bd1-8ca7e44d0ec2","title":"Synthetic Data Analysis Basics","provider":"Saylor University","official_url":"https://learn.example.invalid/course/1","skill_tags":["Tableau"],"difficulty":"beginner","language":"id","access_price":"Free","duration_minutes":180,"prerequisites":[],"metadata_verified_at":"2026-12-01T12:00:00Z","reason":"Meliputi salah satu alternatif kebutuhan yang dipilih."}],
  "applied_constraints":["maximum_budget=IDR 0"],
  "message":"Contoh sintetik; kursus ini bukan record katalog produksi."
}
```

### Empty recommendation response

```json
{
  "analysis_revision":1,
  "state":"catalog_unavailable",
  "learning_need_confirmations":[{"learning_need_id":"a7397bf5-7690-46a6-9634-9812b943285e","confirmation_state":"willing_to_learn"}],
  "courses":[],
  "applied_constraints":[],
  "message":"Belum ada katalog kursus yang terverifikasi dan diizinkan. Anda dapat meninjau prioritas belajar dan mencari sumber belajar secara mandiri."
}
```

### Revision conflict (`412`)

```json
{"error":{"code":"revision_conflict","message":"Sesi berubah. Muat ulang sebelum melanjutkan.","request_id":"req-example-412","retryable":false,"details":{"current_revision":4}}}
```

### Consent denied (`403`)

```json
{"error":{"code":"consent_denied","message":"Persetujuan pemrosesan CV belum diberikan. Tidak ada pemrosesan yang dilakukan.","request_id":"req-example-403","retryable":false,"details":{}}}
```

### Consent missing (`422`)

```json
{"error":{"code":"consent_required","message":"Persetujuan diperlukan sebelum CV diproses.","request_id":"req-example-422","retryable":false,"details":{}}}
```

### Session expired (`404`)

```json
{"error":{"code":"session_expired","message":"Sesi telah berakhir. Mulai sesi baru untuk melanjutkan.","request_id":"req-example-404","retryable":false,"details":{}}}
```

### Session deletion

`DELETE /api/v1/sessions/{session_id}` with bearer token and current `If-Match` returns `204 No Content`; it has no response body. Example success response: `HTTP/1.1 204 No Content`.

## Authentication amendment

The OpenAPI `BetterAuthJWT` scheme replaces the superseded RC1 anonymous bearer and applies to all six business operations; `GET /health` remains public. FastAPI verifies signature/algorithm, issuer, audience, expiration, `sub`, and trusted `sid`, then checks that the Better Auth session is still active and bound to the subject. An analysis session must match both owner and `sid`. Google tokens and Better Auth cookies are not API credentials. Missing/invalid/expired/revoked JWT returns 401; policy denial returns 403; cross-owner/device access returns non-disclosing 404; unavailable auth-state verification returns fail-closed 503. Logout revokes the current auth session, synchronously purges its analysis sessions and fences in-flight work before success. The exact implementation gates are in [Authentication Architecture](../02-architecture/AUTHENTICATION_ARCHITECTURE.md).

Better Auth owns `/api/auth/*`; those dynamic endpoints are intentionally not modeled as FastAPI operations or given invented schemas here. `POST /api/v1/sessions` returns only the session representation and ETag, not a bearer token. Contract `0.3.0-rc.2` is jointly frozen from the approvals recorded above. No anonymous bearer fallback is allowed.

## Errors and recovery

Error shape: `{ "error": { "code": "...", "message": "Indonesian safe message", "request_id": "...", "retryable": false, "details": {} } }`. Details must not contain PII, source text, prompts or provider responses.

| HTTP | Code | Client action |
|---|---|---|
| 400 | `invalid_request` | Show field errors; preserve user input |
| 401 | `invalid_access_token`, `authentication_session_inactive` | Clear in-memory API token; reacquire once through a valid Better Auth session or require sign-in. No anonymous fallback. |
| 403 | `consent_denied`; `forbidden` for an authenticated operation denied by policy | Do not process denied CV upload; for other policy denial show a safe access message |
| 404 | `session_not_found`, `session_expired` | Clear in-memory token/state; offer a new session; no restore |
| 412 | `revision_conflict` | Refetch current state and ETag; ask user to resolve; do not overwrite |
| 413 | `file_too_large`, `document_resource_limit` | Show approved configured limit and allow another file |
| 415 | `unsupported_document` | Explain text-based PDF/DOCX requirement |
| 422 | `consent_required`, `document_unreadable`, `job_description_required`, `invalid_learning_need`, `invalid_request` | Correct missing/invalid input; no automatic retry |
| 429 | `rate_limited` | Respect `Retry-After`; do not loop automatically |
| 502/503 | `ai_unavailable`, `catalog_unavailable`, `auth_keys_unavailable`, `auth_state_unavailable` | Preserve confirmed data; user may retry safely. Auth/JWKS state failure is fail-closed and no career operation proceeds. |
| 504 | `processing_timeout` | Poll current session state; user may explicitly retry with a fresh ETag |

Unexpected 5xx uses a generic safe message and server-generated `X-Request-ID`. `consent_required` is returned when the multipart boolean is missing; `consent_denied` is returned when it is false. Authentication/validation/precondition failures do not refresh session expiry.

## Retry, timeout, CORS and caching

- `POST /api/v1/sessions` is non-idempotent. Never retry automatically. Prevent duplicate UI submissions while pending. A network failure may leave an unreachable session until normal expiry. Offer an explicit user-initiated retry, explaining it may create another session.
- No `Idempotency-Key` header or idempotency infrastructure is part of this release candidate. All mutations after creation use `If-Match`. Do not automatically replay POST analysis/recommendation calls after an ambiguous network failure; refetch state/ETag and require a user-initiated retry.
- GET may use bounded backoff and honor `Retry-After`. Retry a PUT only with the same payload and current ETag; on 412 refetch and reconcile before resubmission.
- Per-attempt AI timeout is 30 seconds; total AI operation deadline is 90 seconds. Permit at most one provider fallback per AI operation, only with applicable consent. Stop at the deadline; no unbounded retries.
- Do not automatically retry 401, 403, 404, 412, 413, 415 or 422.
- CORS is deployment configuration, not an API endpoint. Development origin: `http://localhost:5173`. Configure additional explicitly trusted origins per environment. Allow methods `GET, POST, PUT, DELETE, OPTIONS`; request headers `Authorization, Content-Type, If-Match`; expose response headers `ETag, Retry-After, X-Request-ID`. `X-Request-ID` is the canonical server-generated correlation header. Never use unrestricted origins or wildcard origins with credentials. Active-session verification failures do not refresh inactivity; absolute expiry never extends. In-flight analysis/recommendation checks active `sid`, current session and captured revision before returning/publishing; revoked/deleted/stale results are discarded.
- Session responses use `Cache-Control: no-store`; never cache token-bearing responses in shared proxies.

## Session state transitions (candidate)

`created ? awaiting_cv ? cv_processing ? awaiting_cv_confirmation ? cv_confirmed ? awaiting_target ? analysis_processing ? analysis_ready ? recommendations_ready`. Upload denial/failure returns to `awaiting_cv` without CV content or expiry refresh. Profile correction remains `awaiting_cv_confirmation` until accepted. Analysis failure preserves confirmed inputs for a user-initiated retry. Preference or learning-need decisions update through recommendations; they invalidate only recommendation results, not `analysis_revision`. CV/profile replacement invalidates the current analysis. Expiry can occur from any active state; deletion can occur from any authorized active state. Expired/deleted sessions are terminal. Exact internal async scheduling is implementation detail.

## Release-candidate notes

This contract is jointly frozen for implementation; business API implementation remains in progress. Google OAuth and live JWT/session interoperability remain pending; model access/provider terms, external AI privacy, course permissions/catalog availability, mobile and accessibility remain unverified. See [Decision Log](../05-development/DECISION_LOG.md).

\n
