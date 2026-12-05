# Decision Log

## H1 — Aturan kolaborasi Git dan dokumentasi (berlaku)

Keputusan Product Owner ini berlaku bagi kedua developer dan menggantikan aturan feature branch/merge pada catatan sebelumnya.

| Keputusan | Aturan resmi | Status |
|---|---|---|
| Branch kerja | Seluruh pengembangan langsung pada `main`; tidak menggunakan feature branch, branch `develop`, atau pull request sebagai alur rutin | Disetujui Product Owner |
| Sinkronisasi | Periksa root/origin/branch/status; fetch sebelum bekerja dan push; pertahankan commit serta perubahan developer lain | Disetujui Product Owner |
| Riwayat | Tidak boleh force push, reset destruktif, atau menghapus/menimpa pekerjaan developer lain | Disetujui Product Owner |
| Dokumentasi | Perubahan teknis bermakna dicatat dalam bahasa Indonesia formal; checkpoint stabil dicatat pada satu DEVELOPMENT_LOG | Disetujui Product Owner |
| Pesan commit | `<jenis>(<modul>): <deskripsi bahasa Indonesia>` dengan jenis yang ditentukan dalam DEVELOPMENT_GUIDELINES | Disetujui Product Owner |
| Identifier source code | Tetap menggunakan bahasa Inggris | Disetujui Product Owner |

Pedoman lengkap dan langkah sinkronisasi yang aman terdapat di [DEVELOPMENT_GUIDELINES.md](DEVELOPMENT_GUIDELINES.md). Keputusan H1 ini mengubah tata kerja saja; tidak mengubah scope produk, business rules, atau API `0.3.0-rc.2`.

## H1 — Environment, skills, dan gerbang verifikasi teknis

| Topik | Keputusan atau status | Status |
|---|---|---|
| Environment | Toolchain lokal dicatat tanpa instalasi atau upgrade; `psql` dan Skills CLI tidak tersedia | Diverifikasi pada H1; client database belum diperlukan |
| Agent skills | Sepuluh skill backend/AI resmi dipasang global dan dipatok pada revisi sumber; tiga skill workflow sudah tersedia global dan tidak diduplikasi | Tercatat pada [AGENT_SKILLS.md](AGENT_SKILLS.md); tidak ada paket skill yang dipublikasikan |
| Kandidat AI awal | `gemini-3.5-flash-lite` direkomendasikan hanya untuk verifikasi sintetis awal berdasarkan satu fixture historis | Keputusan model final masih `PENDING_DECISION` |
| SDK Gemini | `google-genai==1.75.0` adalah versi historis pada rehearsal; skill Gemini yang dipasang menyarankan SDK lebih baru | Kompatibilitas dan versi implementasi harus diverifikasi serta diputuskan eksplisit sebelum pemakaian; tidak diubah otomatis |
| Provider cadangan | Tidak mengaktifkan provider cadangan dan tidak mengubah disclosure/consent tanpa keputusan bersama yang sesuai | Tetap `PENDING_DECISION` dan tunduk pada kontrak/privacy yang disetujui |
| Tugas LLM | Ekstraksi CV, ekstraksi persyaratan kerja, serta pemetaan bukti dan saran perbaikan CV tetap tiga tugas inti | Disetujui; pemrosesan deterministik tetap milik Python |
| Kontrak API | Versi `0.3.0-rc.2`; persetujuan Product Owner dan Khairul tercatat; freeze bersama dicatat 2026-12-05 | `JOINTLY_FROZEN`; rincian pada D-011 |

Hasil satu fixture tidak menjadi klaim akurasi umum atau bukti produksi. Tidak ada pemanggilan Gemini, OAuth, akses database, atau penggunaan CV asli pada H1. Gerbang model, SDK, ketentuan pemrosesan provider, biaya/kuota, disclosure, dan consent harus diselesaikan sebelum penggunaan terkait.

## H0 monorepo decisions (current)

The following project-owner decisions govern the official hackathon monorepo and supersede any conflicting historical repository, ownership, or implementation instructions retained below.

| Decision | Current official rule | Status |
|---|---|---|
| Repository | `aprizal543/miladitfest19-LASKAR-UHTP`, one monorepo | Approved by project owner |
| Clean start | Application source starts from zero; historical repositories and rehearsal workspaces are reference-only | Approved by project owner |
| Career architecture | Modular monolith in `backend/`; required auth runtime is `auth-service/` in this monorepo | Approved by project owner |
| Team | Exactly two developers: Aprizal owns backend/auth/AI/database; Khairul Anuar owns frontend/UI/UX/frontend tests | Approved by project owner |
| Shared contract | One canonical contract under `docs/03-api/`; `0.3.0-rc.2` was approved by the Product Owner and Khairul; Aprizal recorded joint freeze on 2026-12-05 after confirming no semantic changes followed | `JOINTLY_FROZEN`; existing approvals recorded in API contract and FE3 log |
| AI model | `gemini-3.5-flash-lite` is recommended for initial synthetic verification based on one diagnostic fixture; explicit model decision remains required before implementation | Pending decision/verification |

The source revision and historical evidence are recorded in the official [H0 development log](DEVELOPMENT_LOG.md) and [rehearsal lessons](REHEARSAL_LESSONS_LEARNED.md). No organizer approval or permission to reuse historical implementation/design artifacts is inferred.

**Version:** 0.5 (R1 auth contract candidate 0.3.0-rc.2)<br>
**Status:** Jointly frozen `0.3.0-rc.2` on 2026-12-05 from Product Owner approval (2026-12-03) and Khairul approval recorded in FE3<br>
**Owner:** Aprizal (Technical Lead / decision recorder)<br>
**Purpose:** Record authoritative decisions, superseded choices and implementation verification gates.<br>
**Requirements:** Cross-cutting product, API, architecture and privacy requirements.<br>
**Related:** [PRD](../01-product/PRD.md), [SRS](../01-product/SRS.md), [Authentication architecture](../02-architecture/AUTHENTICATION_ARCHITECTURE.md), [Roadmap](DEVELOPMENT_ROADMAP.md).

## Status vocabulary

`PRODUCT_OWNER_APPROVED` records explicit owner approval, not implementation. `PROPOSED` is an engineering implementation detail needing review. `VERIFIED` is checked evidence. `PENDING_VERIFICATION` needs external or runtime evidence. `SUPERSEDED` must not guide new work. `PENDING_DECISION` requires a new owner choice. `REOPENED_FOR_REVIEW` means a prior approval was not revoked, but a new requirement requires compatibility review. Product Owner and Khairul approvals plus the joint API freeze for `0.3.0-rc.2` are recorded in D-011; implementation and runtime verification have separate statuses.

## Product and architecture decisions

| ID | Decision | Status |
|---|---|---|
| D-001 | FixKarier is an AI Career Assistant for Indonesian fresh graduates, final-year students and entry-level job seekers. SDG 8 framing supports informed career preparation and does not guarantee employment. | `PRODUCT_OWNER_APPROVED` |
| D-002 | Preserve the five analysis stages and three core innovations. | `PRODUCT_OWNER_APPROVED` |
| D-003 | MVP includes landing/dashboard, authenticated CV workflow, evidence analysis, confirmed learning needs, course recommendations, temporary sessions and deletion. Exclusions include chatbot, OCR, job search/applications, CV builder, permanent analysis history, payments, gamification and hiring/employability/unsupported ATS scores. | `PRODUCT_OWNER_APPROVED` |
| D-004 | Frontend: React/TypeScript/Vite/Tailwind/shadcn/TanStack Query. Career backend: Python/FastAPI modular monolith. Auth: Node.js/TypeScript/Express/Better Auth in `auth-service/` in the official monorepo. PostgreSQL with Better Auth-owned `auth` and SQLAlchemy/Alembic-owned `career` schemas. | `PRODUCT_OWNER_APPROVED` |
| D-005 | Exactly three core LLM tasks; deterministic Python validates schemas, references/quotes, normalized skills, evidence statuses, priorities and course eligibility/ranking. | `PRODUCT_OWNER_APPROVED` |
| D-006 | Evidence statuses `supported`, `insufficient`, `not_found`, `uncertain`; importance `required`, `preferred`, `unspecified`; action `maintain`, `improve_cv`, `learn`, `clarify`. Missing CV evidence is not proof of missing ability. | `PRODUCT_OWNER_APPROVED` |
| D-007 | Saylor University is the primary course source candidate and Microsoft Learn an additional candidate. Only verified, permitted, available official records may be recommended. Catalog readiness remains unverified. | `PRODUCT_OWNER_APPROVED` |
| D-008 | Recommendation weights 50/20/15/10/5 remain configurable heuristics, not probabilities or measured quality. | `PRODUCT_OWNER_APPROVED` |
| D-009 | Preserve permanent catalog tables: `course_providers`, `courses`, `skills`, `skill_aliases`, `course_skills`. CV and analysis data remain temporary in process memory; no permanent analysis history. | `PRODUCT_OWNER_APPROVED` |
| D-010 | Analysis session is a UUID object owned by authenticated user and Better Auth session ID; single FastAPI worker, 60-minute inactivity, 4-hour absolute life, manual deletion and revision tracking. | `PRODUCT_OWNER_APPROVED` |
| D-011 | Preserve six FastAPI business operations and public `GET /health`. Contract version 0.3.0-rc.2 is jointly frozen based on the recorded Product Owner and Khairul approvals; no semantic change followed those approvals. | `JOINTLY_FROZEN` |
| D-012 | SWISS LIGHT PRECISION, approved brand colors, white-dominant surfaces, five-stage workflow and Plus Jakarta Sans remain the design direction. Mobile/accessibility review remains pending. | `PRODUCT_OWNER_APPROVED` |
| D-013 | Team roles and separation of rehearsal from official competition repositories remain as documented in AGENTS and development guidelines. | `PRODUCT_OWNER_APPROVED` |

## Product Owner approvals dated 2026-12-03

All rows in this section are `PRODUCT_OWNER_APPROVED`. They do not claim implementation, runtime evidence or Khairul's sign-off.

| ID | Approved decision | State |
|---|---|---|
| D-014 | Text-based PDF/DOCX only; max upload 10 MiB; max PDF 10 pages; decompressed DOCX 50 MiB; extracted CV text 50,000 characters; job description 15,000 characters. | `PRODUCT_OWNER_APPROVED` |
| D-015 | Analysis inactivity 60 minutes; absolute lifetime 4 hours; temporary session storage in memory with one FastAPI worker. | `PRODUCT_OWNER_APPROVED` |
| D-016 | Better Auth API JWT lifetime 5 minutes, browser memory-only; Better Auth auth session lifetime 7 days; auth cookie HttpOnly and Secure under HTTPS. | `PRODUCT_OWNER_APPROVED` |
| D-017 | Session creation is non-idempotent, no automatic retry; ETag/If-Match controls career-session revisions. | `PRODUCT_OWNER_APPROVED` |
| D-018 | AI timeout 30 seconds per attempt, 90-second total operation deadline, at most one provider fallback and only with applicable consent. | `PRODUCT_OWNER_APPROVED` |
| D-019 | PostgreSQL; separate `auth` and `career`; Better Auth owns auth migrations; SQLAlchemy/Alembic own career migrations. | `PRODUCT_OWNER_APPROVED` |
| D-020 | React port 5173, FastAPI port 8000, auth service port 3001, Plus Jakarta Sans primary typography. | `PRODUCT_OWNER_APPROVED` |
| D-021 | Better Auth is mandatory; Google is the sole OAuth provider; login is required before CV upload in rehearsal and targeted for official MVP. No password login or additional providers. | `PRODUCT_OWNER_APPROVED` |
| D-022 | Better Auth JWT/JWKS replaces anonymous analysis bearer. Every business request validates JWT and active auth session; logout revokes the relevant auth session and deletes its analysis sessions. Account deletion cleans account/auth/analysis data under retention rules. | `PRODUCT_OWNER_APPROVED` |
| D-023 | Retain only necessary identity/auth records. Never persist raw CVs, extracted personal data, job descriptions, analysis results or permanent history. OAuth consent is separate from CV/AI processing consent. | `PRODUCT_OWNER_APPROVED` |
| D-024 | Use synthetic CV/JD during rehearsal until external AI provider terms and applicable consent are satisfied. Do not log documents, tokens or sensitive content. | `PRODUCT_OWNER_APPROVED` |

## Project Owner decision dated 2026-12-05

This infrastructure choice comes from the Project Owner's H2 recovery instructions. It does not authorize access to production or a database migration.

| ID | Approved decision | State |
|---|---|---|
| D-025 | Neon PostgreSQL Free, project `FixKarier-Hackathon`, AWS Singapore, database `neondb`; use the existing `development`, `testing`, and `production` branches according to their separate purposes. Runtime credentials and branch connectivity remain unverified. Do not access or migrate `production` in H2. | `PRODUCT_OWNER_APPROVED` |

## Reopened and superseded decisions

| Earlier decision | Reconciliation | Status |
|---|---|---|
| Anonymous per-analysis bearer authorization | Replaced by Better Auth JWT with active-session validation and `sub`/`sid` binding. No anonymous bypass remains. | `SUPERSEDED` |
| Better Auth, Google provider or OAuth-before-upload considered open options | Product Owner approved all three scope choices in D-021; runtime implementation remains unverified. | `REOPENED_FOR_REVIEW` → `PRODUCT_OWNER_APPROVED` |
| No permanent raw-CV storage and temporary sessions considered a proposal | Internal retention policy is approved in D-023; external-provider retention remains pending. | `REOPENED_FOR_REVIEW` → `PRODUCT_OWNER_APPROVED` |
| Previous 30-minute timeout, imprecise 10 MB cap, old extra API endpoints, Rust/Axum/Tokio/SQLx, dark design | Superseded by current explicit limits, six-operation contract, Python/FastAPI stack and Swiss Light Precision. | `SUPERSEDED` |

## Implementation proposals and verification gates

| ID | Candidate detail | Status |
|---|---|---|
| P-013 | `VITE_API_BASE_URL` host-only origin; local FastAPI `http://localhost:8000`; frontend appends `/api/v1`. Auth routes use `/api/auth`. | `PROPOSED` |
| P-014 | FastAPI private auth-service interface verifies active `(sub, sid)` on each protected request and synchronously purges/fences analysis sessions before logout/revocation/account deletion completes. Fail closed if verification/cleanup is unavailable. | `OFFLINE_FOUNDATION_IMPLEMENTED`; live integration and session-store purge pending |
| P-015 | ETag changes with effective expiry refresh while content revision is stable on GET; strong `If-Match` required for mutations; stale work cannot overwrite newer revisions. | `PRODUCT_OWNER_APPROVED`; runtime compatibility pending |
| P-016 | Plus Jakarta Sans is primary font. | `PRODUCT_OWNER_APPROVED`; asset/loading `PENDING_VERIFICATION` |
| P-019 | Implementation pins Better Auth 1.7.29, Node.js 22, Express 5.1.0, and PyJWT 2.15.1; verify generated `auth` schema, Google callback/scopes, `sid` claim, signing, JWKS rotation, cookie/CSRF settings and Python interoperability. | `OFFLINE_PINNED`; live verification pending |
| P-020 | Verify Better Auth user/session lifecycle hooks, reliable live-session lookup, idempotent cross-runtime cleanup, fail-closed logout/account deletion, multi-device behavior and in-flight work fencing. | `OFFLINE_FOUNDATION_IMPLEMENTED`; live verification pending |
| P-021 | Exact deployment hostnames, HTTPS callback URLs, trusted origins and secret-manager configuration. | `PENDING_VERIFICATION` |
| P-022 | Exact external AI data processing, retention terms and consent before real CV data. | `PENDING_VERIFICATION` |
| P-023 | Model IDs/access/terms and eligible course catalog permissions/availability. | `PENDING_VERIFICATION` |
| P-024 | Mobile visual approval and accessibility conformance. | `PENDING_VERIFICATION` |

Better Auth documentation verifies the library's documented capabilities but does not prove FixKarier runtime behavior. OAuth, database and JWT/JWKS runtime checks are `NOT RUN`. Proposed private lifecycle callback and exact `sid` implementation must meet the approved revocation outcome; these are engineering gates, not product decisions. See [Authentication Architecture](../02-architecture/AUTHENTICATION_ARCHITECTURE.md).

## Review status

Product Owner: **APPROVED**, 2026-12-03. Khairul: approval of `0.3.0-rc.2` recorded in FE3. Aprizal recorded the joint freeze on 2026-12-05 after confirming unchanged contract semantics. Model/provider, course catalog, external AI privacy, mobile/accessibility and runtime checks remain pending as identified above.
