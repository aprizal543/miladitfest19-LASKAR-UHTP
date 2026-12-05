# Authentication service instructions

Follow the shared [root AGENTS.md](../AGENTS.md), [authentication architecture](../docs/02-architecture/AUTHENTICATION_ARCHITECTURE.md), [system architecture](../docs/02-architecture/SYSTEM_ARCHITECTURE.md), [database design](../docs/02-architecture/DATABASE_DESIGN.md), and canonical [API contract](../docs/03-api/API_CONTRACT.md). Aprizal owns this module.

Use Better Auth with Google-only OAuth. OAuth must complete before CV upload. Preserve the five-minute FixKarier API JWT, browser-memory-only token storage, seven-day auth session, Secure/HttpOnly cookie under HTTPS, trusted JWKS, JWT signature/claim validation, and active auth-session verification for every protected API request. Bind user and auth-session ownership, revoke on logout, isolate users/devices, and fail closed when verification or cleanup cannot be confirmed.

Better Auth alone owns generated schema and migrations in PostgreSQL `auth`; the career backend owns `career`. Coordinate the private lifecycle boundary with the backend owner. Do not add password login, anonymous bypass, extra public career routes, or edit `backend/` or `frontend/` without coordination. Never log credentials, cookies, JWTs, OAuth tokens, or private keys.
