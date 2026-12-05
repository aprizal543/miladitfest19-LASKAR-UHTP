# Frontend Handoff

**Version:** 0.4 (R1 auth amendment)<br>
**Status:** Canonical frontend handoff for Khairul; API review and joint contract freeze pending; implementation not started<br>
**Owner:** Khairul Anuar (Frontend)<br>
**Purpose:** Map the approved user workflow to frontend responsibilities and API boundaries.<br>
**Requirements:** FR-CV-001/002, FR-JOB-001, FR-SKILL-001…003, FR-CV-003, FR-COURSE-001/002, FR-SESSION-001, NFR-UX-001.<br>
**Related:** [UI/UX](UIUX_SPECIFICATION.md), [Design system](DESIGN_SYSTEM.md), [API](../03-api/API_CONTRACT.md), [SRS](../01-product/SRS.md), [Authentication Architecture](../02-architecture/AUTHENTICATION_ARCHITECTURE.md).

## Stack and ownership

Use React, TypeScript and Vite; Tailwind CSS and shadcn/ui; TanStack Query for server state; Lucide Icons; npm; Playwright for browser QA. Khairul owns frontend architecture, UI/UX implementation, authentication interface, the complete workflow, responsive/accessibility behavior, API integration, and frontend/browser testing. Backend response is the source of integrated analysis/catalog content.

## Complete frontend responsibility

Khairul owns implementation decisions inside `frontend/` as long as they respect shared product requirements and the API contract. The assignment includes:

- Landing page, Google login interface, authenticated dashboard, logout, and deletion interactions.
- CV upload and CV information confirmation/editing.
- Career target and user-provided job description entry.
- Skill evidence visualization, source evidence, and uncertainty states.
- Learning priorities and user learning decisions.
- Course recommendation interface, including honest empty and catalog-unavailable states.
- Grounded CV improvement suggestions tied to confirmed facts.
- Loading, empty, validation, API/provider error, and session-expiry states.
- Responsive behavior, keyboard access, accessibility semantics, and Indonesian product-facing text.
- Canonical API integration and frontend unit/component plus browser/E2E testing.

This shared handoff and the repository instructions provide context for Khairul's independently managed AI coding agent; no separate master prompt is required. H0 creates no frontend source code and installs no skills.

## Product and page layout

FixKarier supports Indonesian fresh graduates, final-year students and entry-level job seekers. The five stages and non-goals are canonical in the [PRD](../01-product/PRD.md). The visual direction is Swiss Light Precision. Historical images are not part of this repository; written tokens/specifications are canonical.

Landing page sections, in order: navigation; hero with “Kenali potensimu. Bangun kariermu.” and “Mulai Analisis CV”; problem plus three product innovations; five-stage workflow; final CTA with SDG 8 context; footer. The primary CTA routes unauthenticated users to Google sign-in, then to the authenticated analysis dashboard after success. Do not add registration/password forms or unrelated marketing. Fake metrics, testimonials and extra marketing sections remain prohibited.

Dashboard uses a white sidebar and light workspace, compact topbar, minimal authenticated user display name/avatar, temporary-session status and end-session action, five-stage navigation, target and CV overview/confirmation, four evidence summaries, full-width skill-gap table, three-column priorities below the table on desktop, grounded CV suggestions, learning preferences and course recommendations. Include a minimal logout and account-deletion action. On narrow screens collapse sidebar to accessible navigation, stack evidence rows into labeled cards, and stack priority columns. Do not let fixed controls cover content or redesign the existing page.

Recommended component boundaries: `AppShell` (session lifecycle/navigation), `WorkflowStepper`, `SessionStatus`, `CvUploadForm`, `CvConfirmationEditor`, `CareerTargetForm`, `EvidenceSummary`, `SkillGapTable`/`EvidenceCardList`, `PriorityColumns`, `CvSuggestionList`, `LearningNeedConfirmation`, `LearningPreferenceForm`, `CourseResults`, `EmptyState`, `ErrorNotice`, and `DeleteSessionDialog`. Keep forms and presentation separate from API/query hooks. These names are guidance, not a required component library.

## API configuration and session lifecycle

Use `VITE_API_BASE_URL` as a host-only API origin; direct local development default is `http://localhost:8000`. Frontend code constructs `/api/v1/...`; health is `/health`. Do not append `/api/v1` to this variable. Vite development origin is `http://localhost:5173`; auth service is `http://localhost:3001`. Prefer a local/deployment same-origin proxy for `/api/auth` and `/api/v1`; keep exact trusted origins and CORS. Never put credentials or secrets in `VITE_*`. Read API behavior only from the shared [0.3.0-rc.2 candidate](../03-api/API_CONTRACT.md) and [OpenAPI](../03-api/openapi-contract.yaml); no competing contract copy. Product Owner approved the candidate; Khairul approval and joint freeze remain pending, so layout work can proceed but API integration/client generation must wait.

Operation mapping remains the six existing paths: `POST /api/v1/sessions`, `GET /api/v1/sessions/{session_id}`, `PUT /api/v1/sessions/{session_id}/cv`, `POST /api/v1/sessions/{session_id}/analysis`, `POST /api/v1/sessions/{session_id}/recommendations`, and `DELETE /api/v1/sessions/{session_id}`. Mutations use current ETag/`If-Match`; health is unauthenticated. Every business operation requires a Better Auth FixKarier JWT and per-request live auth-session verification. Analysis sessions bind to JWT `sub` plus `sid`; no anonymous bearer fallback. Better Auth-managed `/api/auth/*` endpoints are not described by the FastAPI OpenAPI file.

Use the Better Auth React client for Google sign-in, session state and JWT acquisition (`authClient.token()` as documented by the pinned release). Keep the FixKarier JWT in JavaScript memory only; never use localStorage, sessionStorage, persistent JWT cookies, URL parameters, logs, analytics or screenshots. Better Auth's separate auth cookie must be HttpOnly and Secure under HTTPS and is never read by frontend code. Refresh may lose the JWT: reacquire through a still-valid Better Auth authentication session; otherwise require sign-in. Auth session lasts 7 days; API JWT lasts 5 minutes. TanStack Query owns server state; use `Cache-Control: no-store`, retain current ETag, and on `412` refetch state/ETag and reconcile before asking the user to resubmit. A new analysis revision invalidates old learning-need IDs.

## Workflow and interaction requirements

1. Auth entry: resolve auth loading state; require Google sign-in before dashboard upload. Show a Google-specific error/cancel state and retry action. After success, show the user's display name/avatar and acquire the FixKarier JWT; do not use Google's provider token for API calls. Prevent CV upload unless a valid authenticated session and separate CV/AI consent are present.
2. Session creation: create a temporary owner/`sid`-bound session after authentication. Prevent duplicate clicks. Never automatically retry `POST /sessions`; on network failure tell the user an unreachable session may expire normally and offer explicit user retry, which may create another session.
3. Upload accepts PDF/DOCX (approved limits: 10 MiB, 10 PDF pages, 50 MiB decompressed DOCX, 50,000 extracted CV characters), shows upload/parse state, and preserves reupload recovery. Consent is required boolean; block submit unless true. Explain primary and possible fallback AI provider before consent. Consent denial prevents file submission/processing. Confirmation lets users edit/remove extracted facts and confirm before target analysis.
4. Target screen collects a career target and user-provided job description (max 15,000 chars). Preserve the JD as user source; keep OR alternatives grouped. Validate non-empty JD before enabling analysis.
5. Analysis shows indeterminate processing, then real requirements, validated evidence references/quotes, four statuses, rationale, priorities, grounded CV suggestions and `learning_needs`. Each need has a stable ID scoped to `analysis_revision`, related requirement, skill/OR group, evidence status, reason and confirmation state. Distinguish “not found in CV” from lack of skill.
6. Render decisions: `already_mastered` routes to CV evidence improvement; for OR groups the user identifies the mastered alternative. `willing_to_learn` enables course recommendations; `needs_clarification` asks the user; `not_selected` does not trigger courses. Submit decisions and matching `analysis_revision` through existing recommendations operation. Only current revision IDs are accepted. Preferences expose budget, language, time and difficulty. Show only returned eligible courses or backend empty state.
7. Logout confirms removal of the current auth session's analysis sessions, then invokes Better Auth logout; clear JWT and query cache only when server revocation/cleanup succeeds. Offer account deletion through Better Auth's supported flow with explicit confirmation; report failure if cleanup cannot be confirmed. Logout affects the current device/session only; other devices remain active until separately revoked.

Required states: auth loading and error, OAuth cancellation/provider error, authenticated user, auth expiry, session expiry, 401 recovery, cross-user 404, 412 revision conflict, upload/parse loading, validation errors, AI timeout/retry, empty catalog, no learning selected, no eligible course, deletion and logout/account-deletion failure. On 401, attempt one JWT reacquisition through the current valid Better Auth session; retry only safe reads automatically. For a mutation, reconcile/refetch before any user-confirmed resubmission. On 503 auth-state unavailable, fail closed and preserve unsent input. Respect retryability and `Retry-After`. There is no `Idempotency-Key`; do not automatically replay non-idempotent POSTs. AI attempt timeout is 30 seconds, operation deadline 90 seconds, at most one fallback; fallback only when applicable consent covers that provider. Never invent client fallback results.

## Fixtures and acceptance

Mocks may be used only for isolated frontend layout development, stored as clearly named synthetic fixtures and never described as real analysis. Do not hardcode analysis, account identity, session facts or course cards into integrated UI. All integrated workflow data must come from actual backend responses. Do not finalize generated clients or lock DTOs until this release candidate receives joint approval.

Acceptance: landing structure/copy matches above; five analysis stages remain unchanged; dashboard follows approved layout; Google sign-in gates upload; display name/avatar, logout and account deletion use Better Auth state; JWT is memory-only and reacquired only through valid auth session; no Google token reaches FastAPI; auth/session expiry, 401, 404 cross-owner, 412, loading/errors and logout cleanup work; upload and correction recover from validation errors; OR requirements and evidence labels remain understandable; learning recommendations require confirmed needs and preserve hard filters; mobile tables become readable labeled cards; keyboard/focus/labels/status announcements are reviewed; no fabricated data appears; API base URL follows convention. Trace to SRS and [QA plan](../06-quality/QA_TEST_PLAN.md). R1 is still pending joint contract freeze.

## Visual references

Historical screenshots and design-tool implementation artifacts were not copied. Plus Jakarta Sans is Product Owner-approved; deployed font asset/loading remains pending verification. No approved login or mobile mockup is included. Preserve the written Swiss Light Precision requirements in [design system](DESIGN_SYSTEM.md) and [UI/UX](UIUX_SPECIFICATION.md); responsive behavior and accessibility require implementation and verification.
