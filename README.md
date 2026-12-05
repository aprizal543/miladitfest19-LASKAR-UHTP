# FixKarier — LASKAR UHTP

Official hackathon monorepo for FixKarier, an AI Career Assistant for Indonesian fresh graduates, final-year students, and entry-level job seekers. The product supports evidence-based career preparation and does not guarantee employment or provide unsupported employability or ATS scores.

## Start here

1. Read [shared agent instructions](AGENTS.md).
2. Read [product requirements](docs/01-product/PRD.md) and [system requirements](docs/01-product/SRS.md).
3. Review [team responsibilities](docs/05-development/TEAM_RESPONSIBILITIES.md) and the [API contract](docs/03-api/API_CONTRACT.md).
4. Continue with the module-specific README and `AGENTS.md` for your work.
5. For backend setup, review [environment inventory](docs/05-development/DEVELOPMENT_ENVIRONMENT.md) and [agent skills](docs/05-development/AGENT_SKILLS.md).

## Monorepo

| Path | Purpose | Owner |
|---|---|---|
| `backend/` | FastAPI modular monolith for career business logic | Aprizal |
| `auth-service/` | Better Auth runtime and authentication boundary | Aprizal |
| `frontend/` | React application and browser experience | Khairul Anuar |
| `docs/` | Canonical product, architecture, API, design, development, and QA knowledge | Shared by assigned owners |

Application development starts from zero source code. H0 initializes documentation and repository structure only. The official implementation must not import historical source code, migrations, generated clients, fixtures, builds, dependencies, or Git history.

## Product workflow

Google OAuth is required before CV upload and sits outside the five analysis stages: **Unggah CV → Konfirmasi Informasi → Tentukan Target Karier → Analisis Keterampilan → Dapatkan Rekomendasi**. The approved MVP excludes chatbot, OCR, job search/scraping, application automation, CV builder, permanent analysis history, payments, gamification, autonomous product agents, unsupported predictions, and unsupported scores.

## Canonical references

- [Product requirements](docs/01-product/PRD.md) and [SRS](docs/01-product/SRS.md)
- [Architecture](docs/02-architecture/SYSTEM_ARCHITECTURE.md), [authentication](docs/02-architecture/AUTHENTICATION_ARCHITECTURE.md), [database](docs/02-architecture/DATABASE_DESIGN.md), and [AI Engine](docs/02-architecture/AI_ENGINE_SPECIFICATION.md)
- [API contract](docs/03-api/API_CONTRACT.md) and [OpenAPI](docs/03-api/openapi-contract.yaml)
- [Design system](docs/04-design/DESIGN_SYSTEM.md), [UI/UX specification](docs/04-design/UIUX_SPECIFICATION.md), and [frontend handoff](docs/04-design/FRONTEND_HANDOFF.md)
- [Team responsibilities](docs/05-development/TEAM_RESPONSIBILITIES.md), [roadmap](docs/05-development/DEVELOPMENT_ROADMAP.md), and [QA plan](docs/06-quality/QA_TEST_PLAN.md)
- [Development guidelines](docs/05-development/DEVELOPMENT_GUIDELINES.md), [environment inventory](docs/05-development/DEVELOPMENT_ENVIRONMENT.md), [agent skills](docs/05-development/AGENT_SKILLS.md), and [development log](docs/05-development/DEVELOPMENT_LOG.md)

The canonical API contract is version `0.3.0-rc.2`, approved by the Product Owner and Khairul and jointly frozen on 2026-12-05. All six business operations are implemented. Google OAuth/JWT interoperability and live Gemini verification remain runtime gates. The selected initial verification candidate is `gemini-3.5-flash-lite` with `google-genai==1.75.0`; live requests require a locally configured key and remain synthetic-only under the authorized test limit.

## Approved local ports

Frontend `5173`, career API `8000`, authentication service `3001`. Do not change these without an explicit documented decision.

## Current status

H0/H1 established the monorepo, shared documentation, environment inventory, and skills. Khairul owns the evolving frontend and its committed work. H2.1-H2.5 now provide offline FastAPI/parser/Gemini foundations, a PostgreSQL career-catalog model and initial migration, and Better Auth/JWT/session-verification foundations. Database, Google OAuth, and auth interoperability runtime checks remain pending external credentials and branch verification. Historical rehearsal metrics remain diagnostic evidence only.

## Aturan kolaborasi

Pengembangan dilakukan langsung pada `main`; feature branch, branch `develop`, dan pull request bukan alur rutin. Fetch `origin/main` sebelum mulai dan sebelum push, pastikan riwayat lokal tidak tertinggal, serta jangan force push atau menimpa perubahan pengembang lain. Dokumentasikan setiap perubahan teknis yang bermakna dan catat checkpoint stabil pada [development log](docs/05-development/DEVELOPMENT_LOG.md). Gunakan pesan commit bahasa Indonesia formal dengan format `<jenis>(<modul>): <deskripsi>`; identifier source code tetap dalam bahasa Inggris. Jangan publikasikan kredensial, data pribadi, atau artefak sensitif.
