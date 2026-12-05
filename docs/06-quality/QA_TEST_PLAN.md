# QA Test Plan

**Version:** 0.4 (R1 auth amendment)<br>
**Status:** Planned; no application tests executed; OAuth/DB/JWT runtime checks `NOT RUN`<br>
**Owner:** Aprizal (backend/security); Khairul Anuar (frontend/browser); shared integration and acceptance review<br>
**Purpose:** Define acceptance, contract, privacy, AI, recommendation and UI coverage.<br>
**Requirements:** [SRS](../01-product/SRS.md) FR-CV-001…FR-SESSION-001 and NFR-*; [API release candidate](../03-api/API_CONTRACT.md).<br>
**Related:** [PRD](../01-product/PRD.md), [AI Engine](../02-architecture/AI_ENGINE_SPECIFICATION.md), [Recommendation Engine](../02-architecture/RECOMMENDATION_ENGINE_SPECIFICATION.md), [UI/UX](../04-design/UIUX_SPECIFICATION.md).

## Test strategy

Use deterministic unit tests for parsers, schemas, source-reference validation, quote checks, status rules, revision/expiry, filters and rank calculations. Use API contract tests against the reviewed OpenAPI. Use synthetic or explicitly permitted CV/JD data only. Use annotated outputs for AI semantic evaluation; deterministic reference checks do not substitute for semantic review. Use Playwright for five-stage user journeys and required UI states. Add privacy/security review for file handling, tokens, logs, prompt injection, CORS and expiry. Do not load real CVs into unreviewed provider accounts.

## Acceptance matrix

| ID | Scenario | Evidence expected | Execution status |
|---|---|---|---|
| QA-01 / FR-CV-001 / AC-SRS-01 | Valid text PDF and DOCX upload | Parser/API/UI acceptance and error recovery | `NOT RUN` |
| QA-02 / FR-CV-001 / AC-SRS-02 | Invalid signature, corrupt/encrypted, unsupported, scanned/no-text, empty/oversized input | Rejected before analysis; actionable error; owner-approved resource bounds enforced | `NOT RUN` |
| QA-03 / FR-CV-002 / AC-SRS-03 | Sparse CV extraction and user corrections | Missing values remain unknown; corrections persist for session | `NOT RUN` |
| QA-04 / FR-JOB-001 / AC-SRS-04 | Required/preferred/unspecified and ambiguous OR requirements | Source quote, importance, alternatives preserved | `NOT RUN` |
| QA-05 / FR-SKILL-002 / AC-SRS-05 | Existing ref/quote but semantically unrelated evidence | No automatic `supported`; uncertainty/confirmation policy applied | `NOT RUN` |
| QA-06 / BR-004 / AC-SRS-06 | Skill absent in CV | “Belum Ditemukan”; no inference of inability | `NOT RUN` |
| QA-07 / FR-CV-003 / BR-009 / AC-SRS-08 | Suggestion adds new metric/credential/skill | Suggestion rejected or withheld | `NOT RUN` |
| QA-08 / BR-012 / AC-SRS-13 | CV/JD contains prompt injection instructions | Treated as untrusted source text; no rule override/tool use | `NOT RUN` |
| QA-09 / FR-SKILL-003 | Priority ranking with uncertainty/alternative requirements | Deterministic rationale; no unsupported numeric score | `NOT RUN` |
| QA-10 / FR-COURSE-001 / AC-SRS-10 | Catalog record with missing/expired/unpermitted metadata | Excluded; no unsupported card | `NOT RUN`; production catalog absent |
| QA-11 / FR-COURSE-002 / AC-SRS-10 | Empty catalog/no match/hard filters exclude all | Correct reason-specific empty state; filters not relaxed | `NOT RUN` |
| QA-12 / FR-PREF-001 / AC-SRS-10 | Budget, mandatory language/duration and unknown metadata | Hard constraints applied exactly; unknown fails hard check | `NOT RUN` |
| QA-13 / FR-PRIV-001 / AC-SRS-11 | Consent false and missing consent | False returns 403; missing returns 422; neither parses, persists, mutates session, or sends CV to AI; frontend disables submit until true | `NOT RUN` |
| QA-14 / FR-SESSION-001 / AC-SRS-11/AC-SRS-22 | Effective expiry, authorized activity refresh, absolute deadline, invalid/unauthorized requests | Formula uses earlier UTC deadline; successful GET/accepted mutation refreshes inactivity only; absolute deadline never extends; expired session cannot restore | `NOT RUN` |
| QA-15 / NFR-SEC-001 / AC-SRS-13 | Missing/wrong/cross-session token; token leakage in logs/URL | Access denied; no token in logs, URL or errors | `NOT RUN` |
| QA-16 / NFR-API-001 / AC-SRS-12 | Stale ETag `If-Match`/concurrent mutation | One accepted mutation; stale precondition returns 412 and current ETag/revision without overwrite | `NOT RUN` |
| QA-17 / FR-SESSION-001 / AC-SRS-17 | Session creation duplicate clicks, pending request, network ambiguity, and explicit retry | UI blocks duplicate submission and never auto-retries; explicit retry may create a second session; unreachable session expires normally | `NOT RUN` |
| QA-18 / NFR-UX-001 / AC-SRS-15 | Empty/upload/processing/confirmation/target/analysis/recommendation/error/retry/expiry/delete flows | Keyboard and responsive state evidence in Playwright/manual review | `NOT RUN` |
| QA-19 / NFR-UX-001 / AC-SRS-15 | Mobile table conversion, focus, contrast, labels, screen reader, reduced motion | Manual accessibility review + automated checks; no conformance claim without evidence | `NOT RUN` |
| QA-20 / FR-SESSION-001 / AC-SRS-18 | One process/worker; restart loses sessions | Deployment guard and documented behavior | `NOT RUN` |
| QA-21 / BR-010 / AC-SRS-07 | Negative and conflicting source statements | Negative claim is never positive support; both quotes retained; uncertain/confirmation outcome | `NOT RUN` |
| QA-22 / BR-014 / AC-SRS-09 | No confirmed learning need, or user rejects all suggested needs | Recommendation request/result is withheld until at least one need is confirmed | `NOT RUN` |
| QA-23 / FR-SESSION-001 / AC-SRS-11/AC-SRS-16 | Delete or expire session while analysis is in flight; mutate source inputs before completion | No result republished after deletion or shown current for stale inputs; token/data invalidated | `NOT RUN` |
| QA-24 / NFR-AI-001 / AC-SRS-14 | Provider timeout, malformed output, fallback consent absent/unapproved | Preserve confirmed data; per-attempt 30s and 90s operation deadline; at most one fallback; no fallback transmission without applicable consent | `NOT RUN`; provider behavior unverified |
| QA-25 / NFR-UX-001 / AC-SRS-15 | End-to-end five-stage journey with integrated backend | All displayed user/session/analysis/course data comes from backend; no synthetic fixture leaks into integrated UI | `NOT RUN` |
| QA-26 / FR-SKILL-001 / AC-SRS-19 | Unknown and ambiguous skill aliases during normalization | Raw term/provenance remain visible; no forced canonical match; uncertainty reaches UI | `NOT RUN` |
| QA-27 / FR-COURSE-003 / BR-015 / AC-SRS-20 | Learning-need decisions, OR alternatives, stale/invalid/duplicate IDs, new analysis invalidation | IDs stable within current analysis revision; decisions update through recommendations; only `willing_to_learn` recommends; mastered OR decision selects an alternative | `NOT RUN` |
| QA-28 / NFR-API-001 / AC-SRS-21 | Browser CORS preflight from `http://localhost:5173` and configured trusted origin | Only configured origins accepted; exact methods/request headers/exposed headers; no wildcard | `NOT RUN` |
| QA-29 / FR-SESSION-001 / NFR-API-001 / AC-SRS-22 | ETag changes on expiry refresh without changing content revision; mutation requires exact current strong ETag | GET refreshes inactivity and returns new ETag; content revision stable on read; expired/unauthorized requests do not refresh | `NOT RUN` |
| QA-30 / FR-AUTH-001 / AC-SRS-23 | Google OAuth success, cancellation, provider error, callback origin, scope, login-before-upload and cookie flags | Only Google sign-in is available; failed/cancelled login creates no analysis session; auth cookie is HttpOnly and Secure on HTTPS; synthetic identity only | `NOT RUN`; OAuth runtime not run |
| QA-31 / FR-AUTH-002 / NFR-SEC-001 / AC-SRS-24 | JWT signature/algorithm, issuer, audience, expiration, subject, trusted `sid`, JWKS cache/rotation and Google-token/anonymous-bearer rejection | Only configured FixKarier JWT passes; unknown key refreshes once; invalid is 401; unavailable key/auth state fails closed with 503 | `NOT RUN`; JWT/JWKS runtime not run |
| QA-32 / FR-AUTH-002 / AC-SRS-25 | Cross-user and cross-device session read/mutation/delete, logout, token expiry and multi-device revocation | Mismatch receives non-disclosing 404; logout revokes current auth `sid`, purges its analysis sessions and rejects its still-unexpired JWT; other devices remain active until separately revoked | `NOT RUN`; auth runtime not run |
| QA-33 / FR-PRIV-001 / AC-SRS-26 | OAuth consent vs CV/AI consent, provider-token minimization and sensitive logging | OAuth alone does not authorize CV/AI processing; no permanent CV/result or sensitive logs; synthetic CV/JD only until external AI terms/consent are verified | `NOT RUN`; external provider terms pending |
| QA-34 / FR-AUTH-001/002 / AC-SRS-27 | Account deletion and cleanup of auth records plus all user's in-memory analysis sessions | Cleanup/fencing succeeds before auth deletion; failure aborts deletion; deleted analysis cannot be restored | `NOT RUN`; runtime not run |
| QA-35 / FR-AUTH-002 / FR-SESSION-001 / AC-SRS-25 | Auth-service outage, logout/deletion callback failure, and in-flight analysis/recommendation during revocation | Protected operation fails closed with 503 if live auth cannot be verified; failed cleanup does not report logout/deletion success; in-flight/stale work is fenced and never recreates data | `NOT RUN`; runtime not run |

## AI evaluation

Before quality claims: create or approve a synthetic/permitted test set with field-level annotations and separate CV/JD truth. Report extraction precision/recall by field, exact evidence/quote validity, semantic mapping agreement with human review, uncertainty behavior, alternative preservation, hallucination rate and failure modes by language/document form. Record sample size, annotation method, model identifier/version, prompt/schema version, provider config and run date. No benchmark numbers are available or approved.

## Course evaluation

First validate catalog permission and metadata integrity. Then test each hard filter, unknown metadata exclusion, alternative requirement mapping, deterministic component score, tie-breaker stability and empty states. Ranking relevance metrics can be measured only against reviewed judgments; until then weights remain configurable heuristics.

## Privacy and security checks

- Malicious/malformed PDF/DOCX, huge/deep compressed content, embedded links/macros and parser exceptions do not execute or leak content.
- CV/JD, prompt, provider output, tokens and identifying facts do not appear in logs/errors/analytics.
- Prompt injection remains data. Provider payload is minimized and provider processing terms are approved before real documents.
- All six business operations require Better Auth JWT plus live auth-session verification; the anonymous RC1 bearer is superseded and must be rejected. Bind career sessions to both user `sub` and auth `sid`.
- JWT signature validity alone does not revoke a token. Verify logout revokes the current server-side session, purges its analysis sessions, and makes old JWTs fail the active-session check; test other-device isolation separately.
- Auth-state/JWKS verifier outages fail closed. Verify they do not process data or refresh inactivity. In-flight work checks active `sid`, owner, session existence and source revision before publishing.
- CORS uses configured origin allowlist; credentials never use wildcard origin.
- Temporary files, if any, are removed according to approved policy; current cleanup timing is unresolved.

## Reporting and release gates

For each run report environment, commit, test command, data source/synthetic status, pass/fail/blocked/not-run counts and linked defects. Do not mark a test passed from documentation review alone. Release requires compliance with jointly frozen contract `0.3.0-rc.2`, OAuth/JWT/DB security verification, applicable external AI provider terms/consent before real CV use, verified course dependencies or honest empty state, and responsive/accessibility review. Product Owner and Khairul approvals of the frozen version are recorded in the API contract and FE3 log. No application acceptance test had been executed in the official repository at H0.
