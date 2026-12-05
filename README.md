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

The API contract is version `0.3.0-rc.2`: Product Owner approved; Khairul review and joint freeze remain pending. It is not frozen or implemented. The initial AI provider/model decision also remains pending; see the [AI Engine specification](docs/02-architecture/AI_ENGINE_SPECIFICATION.md) and [rehearsal lessons](docs/05-development/REHEARSAL_LESSONS_LEARNED.md).

## Approved local ports

Frontend `5173`, career API `8000`, authentication service `3001`. Do not change these without an explicit documented decision.

## Current status

H0 initialized the shared documentation and repository structure. After H0, Khairul pushed commit `31fb097` with the initial Vite/shadcn frontend scaffold. This H1 work preserves that remote change and does not modify frontend source. Backend, authentication, and AI feature implementation have not been started by this H1 task. Historical AI and test results remain diagnostic evidence only.

## Aturan kolaborasi

Pengembangan dilakukan langsung pada `main`; feature branch, branch `develop`, dan pull request bukan alur rutin. Fetch `origin/main` sebelum mulai dan sebelum push, pastikan riwayat lokal tidak tertinggal, serta jangan force push atau menimpa perubahan pengembang lain. Dokumentasikan setiap perubahan teknis yang bermakna dan catat checkpoint stabil pada [development log](docs/05-development/DEVELOPMENT_LOG.md). Gunakan pesan commit bahasa Indonesia formal dengan format `<jenis>(<modul>): <deskripsi>`; identifier source code tetap dalam bahasa Inggris. Jangan publikasikan kredensial, data pribadi, atau artefak sensitif.
