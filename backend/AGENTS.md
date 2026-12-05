# Backend module instructions

Follow the shared [root AGENTS.md](../AGENTS.md) and the linked product, architecture, AI, database, API, and QA documents. Aprizal owns this module.

Keep career logic in the FastAPI modular monolith. Preserve the six documented business operations, deterministic evidence and recommendation rules, temporary in-memory analysis state, single-worker constraint, and `career` schema ownership. Keep Better Auth-owned data in `auth`; do not create permanent CV/result/history tables. Use only the canonical OpenAPI contract. Coordinate contract changes with Khairul before changing routes, DTOs, headers, or semantics. Do not edit `frontend/` without coordination.

Never send real CV/JD content to a provider before provider terms and separate user consent pass. Fail closed on active-session verification errors. Do not log secrets, tokens, PII, raw documents, prompts, or model responses. Tests must use synthetic or expressly permitted data and must not overstate rehearsal evidence.
