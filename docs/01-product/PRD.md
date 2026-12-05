# Product Requirements Document

**Version:** 0.3 (R1 auth amendment)<br>
**Status:** Product Owner approved; ready for team review; implementation and joint sign-off pending<br>
**Owner:** Aprizal (Product / Technical Lead)<br>
**Purpose:** Canonical product scope, user workflow and outcome boundaries.<br>
**Requirements:** Product scope and FR-CV-001…FR-AUTH-002 (full map below).<br>
**Related:** [SRS](SRS.md), [AI Engine](../02-architecture/AI_ENGINE_SPECIFICATION.md), [UI/UX](../04-design/UIUX_SPECIFICATION.md), [Decision log](../05-development/DECISION_LOG.md).

## Product summary

FixKarier is an AI Career Assistant for Indonesian fresh graduates across disciplines, with final-year students and entry-level job seekers as secondary audiences. It helps people interpret the evidence in their CV against one career target and a job description they supply, review skill evidence and development priorities, and choose learning options. Its three product innovations are Evidence-Based CV Intelligence, Market-Driven Skill Gap Analysis, and Personalized Learning Recommendation. SDG 8 alignment is a product intent, not an impact claim. FixKarier does not guarantee a job.

The specific user problem remains a product hypothesis: no primary user study, product-market-fit evidence, measured impact or AI-quality benchmark is established.

## Goals and non-goals

**Goals:** accept text-based PDF/DOCX CVs; let users confirm and correct extracted facts; compare a user-provided target/JD against those confirmed facts; show source-linked evidence and uncertainty; calculate explainable development priorities; provide CV suggestions grounded in existing facts; recommend only eligible verified learning resources after users confirm learning needs; protect temporary session data.

**MVP includes:** landing page, career-analysis dashboard, CV upload/parsing, confirmation/correction, target and JD entry, evidence-based gap analysis, priorities, grounded CV suggestions, learning preferences, course recommendations with honest empty state, temporary session retrieval/deletion, errors and privacy controls.

**Authentication:** The Product Owner approved Better Auth with Google as the only OAuth provider, required before CV upload in rehearsal and targeted for the official hackathon MVP. It is a login gate outside the five analysis stages. No password login or additional providers are in scope. The JWT replaces the anonymous analysis bearer; every API operation checks an active auth session and session ownership. Implementation and joint frontend sign-off remain pending. See [authentication architecture](../02-architecture/AUTHENTICATION_ARCHITECTURE.md) and [decision log](../05-development/DECISION_LOG.md).

**Other exclusions:** chatbot, OCR, automatic job search/applications, CV builder, permanent analysis history, saved courses, payments, learning progress, gamification, hiring probability/employability score, unsupported ATS score. No autonomous agent, skill assessment or job marketplace. The approved internal privacy policy retains only necessary identity/auth records and prohibits permanent CV and analysis-result storage. External AI provider terms and applicable consent remain pending verification.

## Approved workflow

1. User uploads a text-based PDF or DOCX.
2. Backend validates and parses it into traceable evidence blocks.
3. LLM extracts structured CV information.
4. User confirms or corrects extracted information.
5. User enters a career target and job description.
6. LLM extracts job requirements, preserving importance and alternatives.
7. LLM proposes mappings between requirements and CV evidence.
8. Backend validates proposed references and classifies evidence.
9. Deterministic rules set development priorities.
10. User confirms which learning needs they want recommendations for.
11. Backend filters/ranks eligible catalog records using user preferences.
12. User can change preferences or delete the temporary session.

User-facing stages: **Unggah CV → Konfirmasi Informasi → Tentukan Target Karier → Analisis Keterampilan → Dapatkan Rekomendasi**. No evidence in a CV does not prove the user lacks a skill.

## Requirement map

| ID | Requirement | Acceptance summary | Canonical detail |
|---|---|---|---|
| FR-CV-001 | Upload one PDF/DOCX CV per session | Reject invalid, unsupported, unreadable or unsafe document with recovery guidance | [SRS](SRS.md) |
| FR-CV-002 | Extract traceable CV information; user confirms/corrects | Each extracted claim links to evidence or stays unknown | SRS / AI Engine |
| FR-JOB-001 | Capture target and JD; extract requirements | Preserve source, importance, ambiguity and alternatives | SRS / AI Engine |
| FR-SKILL-001 | Normalize relevant skills | Unknown mappings remain visible and uncertain | SRS / AI Engine |
| FR-SKILL-002 | Classify requirement evidence | Use four approved status values; absence is not ability judgment | SRS |
| FR-SKILL-003 | Prioritize development | Explain linked requirements/evidence and rule-based rationale | SRS |
| FR-COURSE-001 | Recommend eligible courses after needs confirmation | Only `willing_to_learn` decisions for valid IDs in the current analysis revision reach catalog filtering | SRS / Recommendation Engine |
| FR-COURSE-002 | Explain unavailable/no-match catalog | Honest state; do not fabricate or silently relax filters | SRS |
| FR-COURSE-003 | Present and update traceable learning-need candidates | User decision state is explicit; IDs are stable only within the current analysis revision; missing evidence alone is not an actual learning need | SRS / API |
| FR-CV-003 | Suggest grounded CV wording | Every suggestion points to confirmed facts; user decides whether to use | SRS / AI Engine |
| FR-PRIV-001 | Protect, consent for, and delete temporary session data | Separate CV/AI consent is mandatory; raw CV/results are never stored permanently; logout/account deletion clean associated in-memory analysis sessions | SRS / Database Design |
| FR-AUTH-001 | Authenticate users with Better Auth and Google before CV upload | No analysis session or CV upload is available until Google sign-in succeeds; no password or additional OAuth provider is offered | [Authentication architecture](../02-architecture/AUTHENTICATION_ARCHITECTURE.md) |
| FR-AUTH-002 | Authorize every career API operation through a valid FixKarier JWT bound to an active auth session and owner | Invalid/revoked tokens are rejected; users cannot access analysis sessions bound to another user or auth session | SRS / API / Authentication architecture |
| FR-PREF-001 | Apply learning preferences per session | Mandatory budget/language/time constraints are hard filters | SRS / Recommendation Engine |

## Product rules and measurable boundaries

- A job-specific analysis requires a supplied JD. A curated occupation reference is not approved for the MVP unless source permissions and coverage are verified and a product decision records its use.
- Evidence statuses are `supported`, `insufficient`, `not_found`, `uncertain`; Indonesian labels are respectively **Didukung Bukti**, **Bukti Belum Cukup**, **Belum Ditemukan**, **Perlu Konfirmasi**. “Belum Ditemukan” means not found in the submitted CV, not inability.
- Requirement importance is `required`, `preferred`, `unspecified`; action is `maintain`, `improve_cv`, `learn`, `clarify`.
- All recommendation actions are suggestions. No proficiency score, hiring decision, employment probability, or guarantee.
- A course catalog with zero eligible entries returns an honest empty state and learning guidance.

## Assumptions, dependencies and limitations

On 2026-12-03 the Product Owner approved the file/JD limits, session lifetimes, memory-only JWT, Better Auth + Google-only login gate, active-session revocation, internal retention policy, ETag/If-Match, non-idempotent creation/no automatic retry, AI timeout/fallback limits, PostgreSQL ownership, ports and Plus Jakarta Sans. See [Decision Log](../05-development/DECISION_LOG.md). Product Owner approval is not team sign-off or runtime verification. Course-source permissions and catalog readiness, candidate models `gemini-3.8-flash` and `gpt-6.1-terra`, and external AI provider terms/consent remain unverified. Use synthetic CV/JD until external processing conditions are satisfied.
