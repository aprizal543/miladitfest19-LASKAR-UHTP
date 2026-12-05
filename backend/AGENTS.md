# Backend module instructions

Follow the shared [root AGENTS.md](../AGENTS.md) and [product requirements](../docs/01-product/PRD.md), [system requirements](../docs/01-product/SRS.md), [system architecture](../docs/02-architecture/SYSTEM_ARCHITECTURE.md), [authentication architecture](../docs/02-architecture/AUTHENTICATION_ARCHITECTURE.md), [database design](../docs/02-architecture/DATABASE_DESIGN.md), [AI Engine](../docs/02-architecture/AI_ENGINE_SPECIFICATION.md), [recommendation engine](../docs/02-architecture/RECOMMENDATION_ENGINE_SPECIFICATION.md), canonical [API contract](../docs/03-api/API_CONTRACT.md), and [QA plan](../docs/06-quality/QA_TEST_PLAN.md). Aprizal owns this module.

Before setup, review the shared [environment inventory](../docs/05-development/DEVELOPMENT_ENVIRONMENT.md) and [agent skills inventory](../docs/05-development/AGENT_SKILLS.md). Apply the skills mapped there only when relevant; project decisions override generic examples. In particular, do not silently adopt a different Gemini model/SDK, provider fallback, LangChain, RAG, or unsupported infrastructure.

Keep career logic in the FastAPI modular monolith. Preserve the six documented business operations, deterministic evidence and recommendation rules, temporary in-memory analysis state, single-worker constraint, and `career` schema ownership. Keep Better Auth-owned data in `auth`; do not create permanent CV/result/history tables. Use only the canonical OpenAPI contract. Coordinate contract changes with Khairul before changing routes, DTOs, headers, or semantics. Do not edit `frontend/` without coordination.

Never send real CV/JD content to a provider before provider terms and separate user consent pass. Fail closed on active-session verification errors. Do not log secrets, tokens, PII, raw documents, prompts, or model responses. Tests must use synthetic or expressly permitted data and must not overstate rehearsal evidence.

## Aturan kerja langsung di main

Kerjakan perubahan pada branch `main`. Fetch `origin/main` sebelum mulai dan sebelum push; bila remote lebih baru, sinkronkan secara aman dan pertahankan semua pekerjaan lokal. Jangan membuat feature branch atau pull request sebagai alur rutin, jangan force push, dan jangan menimpa perubahan Khairul. Dokumentasikan perubahan backend/AI yang bermakna dan setiap checkpoint stabil dalam development log.

Gunakan skill yang relevan saat tersedia: `fastapi`, `python-testing-patterns`, `test-driven-development`, `gemini-api-dev`, `prompt-engineering-patterns`, `llm-evaluation`, dan `systematic-debugging`. Untuk desain tabel, gunakan `postgresql-table-design`; untuk perubahan API, `openapi-spec-generation`; untuk keamanan, `security-best-practices`; dan untuk verifikasi akhir, `verification-before-completion`. Ikuti kontrak dan batasan proyek bila rekomendasi skill berbeda.
