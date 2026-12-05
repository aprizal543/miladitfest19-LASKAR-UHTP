# Authentication service instructions

Follow the shared [root AGENTS.md](../AGENTS.md), [authentication architecture](../docs/02-architecture/AUTHENTICATION_ARCHITECTURE.md), [system architecture](../docs/02-architecture/SYSTEM_ARCHITECTURE.md), [database design](../docs/02-architecture/DATABASE_DESIGN.md), and canonical [API contract](../docs/03-api/API_CONTRACT.md). Aprizal owns this module.

Review the shared [environment inventory](../docs/05-development/DEVELOPMENT_ENVIRONMENT.md) and [agent skills inventory](../docs/05-development/AGENT_SKILLS.md) before setup. Use the documented Better Auth skills when relevant, but preserve Google-only OAuth, the approved JWT/JWKS and active-session boundary, `auth` schema ownership, and API `0.3.0-rc.2`; generic skill examples do not approve new auth methods or schema owners.

Use Better Auth with Google-only OAuth. OAuth must complete before CV upload. Preserve the five-minute FixKarier API JWT, browser-memory-only token storage, seven-day auth session, Secure/HttpOnly cookie under HTTPS, trusted JWKS, JWT signature/claim validation, and active auth-session verification for every protected API request. Bind user and auth-session ownership, revoke on logout, isolate users/devices, and fail closed when verification or cleanup cannot be confirmed.

Better Auth alone owns generated schema and migrations in PostgreSQL `auth`; the career backend owns `career`. Coordinate the private lifecycle boundary with the backend owner. Do not add password login, anonymous bypass, extra public career routes, or edit `backend/` or `frontend/` without coordination. Never log credentials, cookies, JWTs, OAuth tokens, or private keys.

## Aturan kerja langsung di main

Kerjakan perubahan pada branch `main`. Fetch `origin/main` sebelum mulai dan sebelum push; sinkronkan secara aman tanpa menghapus commit lokal atau perubahan Khairul. Feature branch dan pull request bukan alur rutin. Jangan force push atau menghapus pekerjaan pengembang lain. Dokumentasikan perubahan autentikasi/konfigurasi yang bermakna dan checkpoint stabil di development log.

Gunakan `create-auth` dan `better-auth-best-practices` (nama resmi repository dapat berupa `best-practices`) untuk tugas Better Auth; gunakan `security-best-practices` untuk tinjauan keamanan, `systematic-debugging` untuk diagnosis, serta `verification-before-completion` sebelum menyatakan perubahan siap. Keputusan Product Owner dan dokumen kanonis proyek tetap menjadi acuan utama.
