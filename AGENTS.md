# FixKarier shared agent instructions

## Product and repository

FixKarier is an evidence-based AI Career Assistant for Indonesian fresh graduates, final-year students, and entry-level job seekers, aligned with SDG 8. It supports career preparation without employment guarantees, unsupported employability/ATS scores, or claims that missing CV evidence proves missing ability. This official repository is a clean-start monorepo. H0 initialized the shared documentation. Khairul's commits `31fb097`, `c19e3a4`, and `7a2e134` added the initial Vite/shadcn scaffold and landing page; preserve that work and do not change frontend source during H1 backend/environment tasks. Do not import historical implementation artifacts or Git history.

Career business logic belongs in a Python/FastAPI modular monolith. The required Better Auth service is a separate runtime inside this repository. There are exactly two application developers: Aprizal owns `backend/` and `auth-service/`; Khairul Anuar owns `frontend/`. Shared documentation ownership is recorded in [team responsibilities](docs/05-development/TEAM_RESPONSIBILITIES.md).

## Mandatory reading order

1. This file and [root README](README.md).
2. [PRD](docs/01-product/PRD.md), [SRS](docs/01-product/SRS.md), and [decision log](docs/05-development/DECISION_LOG.md).
3. [System architecture](docs/02-architecture/SYSTEM_ARCHITECTURE.md), [authentication](docs/02-architecture/AUTHENTICATION_ARCHITECTURE.md), [database](docs/02-architecture/DATABASE_DESIGN.md), [AI Engine](docs/02-architecture/AI_ENGINE_SPECIFICATION.md), and [recommendation engine](docs/02-architecture/RECOMMENDATION_ENGINE_SPECIFICATION.md).
4. [API prose](docs/03-api/API_CONTRACT.md) and its single canonical [OpenAPI contract](docs/03-api/openapi-contract.yaml).
5. Read the relevant module `AGENTS.md`, [development guidelines](docs/05-development/DEVELOPMENT_GUIDELINES.md), and [QA plan](docs/06-quality/QA_TEST_PLAN.md). Frontend work must also read the [design system](docs/04-design/DESIGN_SYSTEM.md), [UI/UX specification](docs/04-design/UIUX_SPECIFICATION.md), and [frontend handoff](docs/04-design/FRONTEND_HANDOFF.md).
6. Backend/environment work must also review [environment setup](docs/05-development/DEVELOPMENT_ENVIRONMENT.md) and the [agent skills inventory](docs/05-development/AGENT_SKILLS.md).

## Approved technology and constraints

- Frontend: React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, Lucide Icons, Playwright, npm.
- Career backend: Python, FastAPI, Uvicorn, Pydantic, asyncio, HTTPX, uv, Ruff, Pytest.
- Authentication: Node.js, TypeScript, Express, Better Auth, Google-only OAuth, FixKarier JWT/JWKS, active-session verification on every protected request.
- Data: PostgreSQL; Better Auth owns `auth`, SQLAlchemy 2.x/Alembic own `career`.
- Parsing: pdfplumber, pypdf, python-docx. AI SDK candidate: Google Gen AI SDK, with structured JSON output, shallow provider schemas, strict internal Pydantic validation, and deterministic post-processing.
- Approved ports: frontend 5173, FastAPI 8000, auth-service 3001.

Do not introduce Turborepo, Nx, Bazel, Redis, LangChain, LangGraph, RAG, vector databases, extra microservices, or unapproved external infrastructure. The product has exactly three core LLM tasks: CV fact extraction, JD requirement extraction, and evidence mapping with grounded CV suggestions. Python deterministically owns source/quote verification, normalization, evidence status, business rules, learning priorities, and course eligibility/ranking.

Preserve Google OAuth before upload and the five stages: Unggah CV, Konfirmasi Informasi, Tentukan Target Karier, Analisis Keterampilan, Dapatkan Rekomendasi. Keep chatbot, OCR, job search/scraping, application automation, CV builder, permanent analysis history, payments, gamification, autonomous product agents, unsupported predictions, and unsupported scores out of MVP scope.

## Contract, privacy, and security

The single canonical API contract is `docs/03-api/openapi-contract.yaml` version `0.3.0-rc.2`; Product Owner and Khairul approvals are recorded, and the joint freeze was recorded on 2026-12-05. The six business operations are implemented, while live OAuth/JWT and provider verification remain runtime gates. Do not alter routes or semantics without renewed joint review; any approved contract change requires matching prose/YAML changes and documented approval.

Keep CV, JD, extracted facts, results, and temporary analysis state out of permanent storage. Only the approved career catalog/taxonomy is permanent in `career`. Keep analysis state in process with one FastAPI worker, 60-minute inactivity expiry, four-hour absolute lifetime, revision/ETag preconditions, and deletion/stale-work fencing. Separate provider-processing consent from OAuth consent. Do not send real CV data until provider terms and applicable consent are satisfied. Never log secrets, tokens, raw CV/JD, PII, prompts, or model responses. Fail closed on authentication/session verification failure; bind ownership to user and auth session.

Historical rehearsal evidence is synthetic-diagnostic only. It is not official implementation, general model accuracy, production readiness, or full live application evidence. Model/provider selection remains an explicit pre-implementation decision; do not silently activate an OpenAI fallback or change disclosure.

## Ownership and collaboration

Kerjakan perubahan langsung pada branch `main`. Repository ini tidak menggunakan feature branch, branch `develop`, atau pull request sebagai alur rutin. Sebelum bekerja, periksa root Git, `origin`, branch, dan working tree; fetch `origin/main`, lalu pastikan commit lokal tidak tertinggal. Sebelum push, fetch kembali dan pertahankan semua commit terbaru. Jika terjadi konflik yang tidak aman diselesaikan, hentikan operasi terkait dan laporkan; jangan menghapus atau menimpa perubahan pengembang lain.

Aprizal memiliki `backend/` dan `auth-service/`; Khairul memiliki `frontend/`. Jangan mengubah modul milik pengembang lain tanpa koordinasi. Dokumentasikan fitur, inisialisasi modul, perbaikan bug, perubahan konfigurasi, dan perubahan teknis yang bermakna. Catat checkpoint stabil di `docs/05-development/DEVELOPMENT_LOG.md`, lalu commit dan push langsung ke `main`.

Gunakan pesan commit bahasa Indonesia formal dengan format `<jenis>(<modul>): <deskripsi>`. Jenis yang diizinkan: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `chore`, `ci`, `security`. Identifier source code tetap berbahasa Inggris. Jangan gunakan force push, reset destruktif, atau penghapusan perubahan pengembang lain. Jangan publikasikan kredensial, data pribadi, atau artefak sensitif.

## Penggunaan agent skills

Gunakan skill yang relevan dan tersedia sebelum pekerjaan teknis terkait. Dokumentasi kanonis dan keputusan Product Owner selalu lebih tinggi prioritasnya daripada rekomendasi generik skill. Periksa instruksi dan supporting files sebelum menjalankan skrip. Jangan menambah LangChain, LangGraph, RAG, Redis, vector database, atau teknologi lain di luar scope.

- AI Engine: `gemini-api-dev`, `prompt-engineering-patterns`, `llm-evaluation`, `systematic-debugging`.
- Backend: `fastapi`, `python-testing-patterns`, `test-driven-development`.
- API: `openapi-spec-generation`.
- Database: `postgresql-table-design`.
- Authentication: `create-auth`, `better-auth-best-practices`.
- Security: `security-best-practices`.
- Verifikasi akhir: `verification-before-completion`.

Gunakan nama resmi `better-auth-best-practices`. Skill backend/AI yang tersedia dan sumbernya tercatat pada [inventaris skills](docs/05-development/AGENT_SKILLS.md). Khairul menggunakan agent dan skill pilihannya sendiri; jangan memasang skill frontend atas namanya. Skill Neon hanya diperlukan jika Neon dipilih melalui keputusan yang sesuai; jangan membuat resource database untuk menguji skill.

## Validation and definition of done

Use focused unit, contract, security, and browser tests appropriate to the change, plus repository lint/type/format checks where configured. Do not claim tests ran unless they did. Preserve requirement IDs, acceptance criteria, business rules, and links. A change is done when acceptance criteria have evidence, affected docs/contracts agree, failure/empty states are covered, security/privacy constraints are satisfied, and the relevant owner reviewed it. Report blocked verification accurately. H0 did not install skills or scaffold application frameworks; H1 records the approved backend/AI skill setup. Do not scaffold unrelated frameworks or install duplicate skills.
