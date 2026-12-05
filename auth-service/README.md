# Authentication service

Aprizal owns this Node.js 22, TypeScript, Express 5, Better Auth module. It provides Google-only OAuth and the private active-session verifier; career logic remains in FastAPI. The auth-service uses Better Auth's PostgreSQL adapter and owns the generated `auth` schema. The backend owns `career` through SQLAlchemy/Alembic.

## Local setup

1. Run `npm ci` from this directory.
2. Copy `.env.example` to `.env`, then fill values from the verified Neon **development** branch and the new Google OAuth Client. Do not use rehearsal credentials. Keep `.env` local; the root ignore rules exclude it.
3. The configured Better Auth callback is `http://localhost:3001/api/auth/callback/google`. Register that exact URI only after confirming the competition's Google Cloud terms.
4. Before an auth schema migration, verify the direct URL in Neon Console is the intended `development` or `testing` branch, set `DATABASE_TARGET` to match, then run `npm run auth:migrate`. The command refuses unset/production targets, uses `DATABASE_URL_DIRECT`, creates only the `auth` schema if absent, and delegates auth table migrations to the pinned Better Auth `1.7.29` migration API. Never use this command with the `production` branch.
5. Start the service with `npm run dev`. It binds to `127.0.0.1:3001` and requires the `auth` schema to exist. The public auth handler is mounted at `/api/auth`; private `POST /internal/v1/sessions/verify` requires the shared service secret. `/health` is a local liveness check.

## Security behavior

- Google is the only provider. Email/password is disabled, OAuth scopes are limited to `openid`, `email`, and `profile`, and provider tokens are cleared before account writes.
- Auth sessions last seven days; FixKarier JWTs use the Better Auth JWT plugin with EdDSA, configured issuer/audience, `sub`/`sid`, and five-minute expiry. Session cookie cache is disabled so every verifier request reads the active database session.
- Session deletion and user deletion call the FastAPI private revocation endpoints before Better Auth continues. A failed callback aborts the deletion. Only an acknowledgement succeeds.
- Auth schema connections set `search_path=auth`; production runs behind HTTPS and must use the production origin/callback from deployment configuration rather than local values.
- Do not log credentials, session ids, tokens, callback payloads, or provider responses. OAuth and PostgreSQL live runtime remain unverified until the new credentials and nonproduction branch are available.

## Commands

- `npm run build` — TypeScript build.
- `npm test` — offline auth configuration, lifecycle, private-route, migration-target, and session-lookup tests.
- `npm run auth:migrate` — Better Auth auth-schema migration, only after nonproduction branch verification.

See [module instructions](AGENTS.md), [root instructions](../AGENTS.md), and the canonical [authentication architecture](../docs/02-architecture/AUTHENTICATION_ARCHITECTURE.md).
