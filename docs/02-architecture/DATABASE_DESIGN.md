# Database Design

**Version:** 0.4 (R1 auth amendment)<br>
**Status:** Product Owner-approved schema ownership and retention boundary; offline career models and initial migration implemented; PostgreSQL runtime pending<br>
**Owner:** Aprizal (Database / Data Engineering)<br>
**Purpose:** Define permanent catalog storage and temporary session data boundary.<br>
**Requirements:** FR-COURSE-001/002, FR-PREF-001, FR-SESSION-001, NFR-PRIV-002.<br>
**Related:** [Architecture](SYSTEM_ARCHITECTURE.md), [Authentication](AUTHENTICATION_ARCHITECTURE.md), [Recommendation Engine](RECOMMENDATION_ENGINE_SPECIFICATION.md), [API](../03-api/API_CONTRACT.md).

## Persistence boundary

The Product Owner approved one PostgreSQL database with separately owned schemas: Better Auth owns generated auth structures and migrations in `auth`; SQLAlchemy/Alembic own the five catalog/taxonomy tables in `career`. Exact auth tables/columns must come from the pinned library, configured adapter/plugins and generated schema, not manual design. Career analysis objects remain process-local memory. Internal retention is approved: necessary identity/auth records only, no permanent CV, personal CV data, JD, analysis results or history. External AI provider retention remains `PENDING_VERIFICATION`.

```mermaid
erDiagram
  COURSE_PROVIDERS ||--o{ COURSES : publishes
  COURSES ||--o{ COURSE_SKILLS : covers
  SKILLS ||--o{ COURSE_SKILLS : mapped_to
  SKILLS ||--o{ SKILL_ALIASES : has
  COURSE_PROVIDERS {
    uuid id PK
    text name
    text official_url
    text terms_url
    text usage_permission_status
  }
  COURSES {
    uuid id PK
    uuid provider_id FK
    text provider_course_key
    text title
    text official_url
    text status
    timestamptz verified_at
  }
  SKILLS {
    uuid id PK
    text canonical_name
    text language
  }
  SKILL_ALIASES {
    uuid id PK
    uuid skill_id FK
    text alias
    text language
  }
  COURSE_SKILLS {
    uuid course_id PK,FK
    uuid skill_id PK,FK
    numeric relevance_weight
  }
```

## Tables and relational constraints

| Table | Primary/foreign keys, uniqueness and types (proposed) |
|---|---|
| `course_providers` | `id UUID PK`; `name TEXT NOT NULL UNIQUE` (normalized case-insensitive uniqueness to settle in implementation); `official_url TEXT NOT NULL`; nullable `terms_url TEXT`; `usage_permission_status TEXT NOT NULL` constrained to `pending/permitted/prohibited/unknown`; nullable permission basis and `verified_at TIMESTAMPTZ`, `next_review_at TIMESTAMPTZ`; `active BOOLEAN NOT NULL`. Provider permission never implies course-level permission. |
| `courses` | `id UUID PK`; `provider_id UUID NOT NULL FK → course_providers.id`; nullable `provider_course_key TEXT`; `title TEXT NOT NULL`; `official_url TEXT NOT NULL`; nullable `difficulty TEXT`, `language TEXT`, `access_price_amount NUMERIC`, `currency CHAR(3)`, `access_price_type TEXT`, `duration_minutes INTEGER`; `prerequisites TEXT[]` or reviewed linked skills (R1 schema decision); availability/permission status `TEXT NOT NULL`; nullable permission basis, `metadata_verified_at`, `last_checked_at`, `next_check_at TIMESTAMPTZ`; `active BOOLEAN NOT NULL`. Unique `(provider_id, provider_course_key)` when the key is non-null; official URL unique per provider where verified. |
| `skills` | `id UUID PK`; `canonical_name TEXT NOT NULL`; `language TEXT NOT NULL`; optional `description TEXT`; `active BOOLEAN NOT NULL`; unique normalized `(canonical_name, language)` after normalization policy is selected. |
| `skill_aliases` | `id UUID PK`; `skill_id UUID NOT NULL FK → skills.id`; `alias TEXT NOT NULL`; `language TEXT NOT NULL`; nullable source/provenance; verification state `TEXT NOT NULL`; unique normalized `(alias, language)` where unambiguous. Ambiguous aliases require explicit disambiguation; do not point one alias silently at multiple skills. |
| `course_skills` | Composite PK `(course_id UUID, skill_id UUID)`; both non-null FKs to `courses.id` and `skills.id`; nullable `relevance_weight NUMERIC` constrained to `[0,1]`; nullable reviewed mapping source. No generated mapping becomes production fact without review. |

Cardinality: one provider has zero or many courses; courses and skills are many-to-many through `course_skills`; one canonical skill has zero or many aliases. Deleting a provider/course/skill should be restricted while referenced; prefer deactivation for catalog history. `course_skills` rows may cascade only when a course or skill is physically purged under an approved retention policy. These deletion choices are proposed for R1 schema review. Use check constraints for nonnegative price/duration and valid status values. Nullable means unknown, not free/zero; require currency and access-price type when a price amount exists. `metadata_verified_at` and explicit permission status gate eligibility.

Unknown metadata is `NULL` plus a verification state, never a fabricated value. Store catalog provenance, permission evidence and verification date for each course. No course is eligible solely because the provider is recognized.

## Temporary session model (in memory)

`session_id: UUID`, required `owner_user_id` (`Better Auth` `sub`) and `auth_session_id` (`sid`), plus `session_created_at`, `last_authorized_activity`, absolute expiry, content `revision`, `analysis_revision`, active analysis ID/input snapshot, state, provider-disclosure consent version and accepted provider set, confirmed profile, evidence blocks, target/JD and requirements, analysis/learning-need decisions, and preferences. Do not store idempotency records or an analysis bearer token. Each request verifies owner and active auth session. The FixKarier JWT is browser-memory-only; Better Auth cookie is HttpOnly and separate. Never expose either credential in URL/logs.

Owner-approved expiry: `effective_expiry = min(last_authorized_activity + 60 minutes, session_created_at + 4 hours)`. Successful authorized GETs and accepted valid mutations refresh inactivity; invalid/unauthorized requests, consent denial and failed ETag preconditions do not. Absolute expiry never extends. Timestamps are UTC. Logout revokes the current auth `sid`, removes its sessions and fences in-flight work before success; account deletion cleans all sessions for the owner. If auth state or cleanup cannot be confirmed, fail closed. Deletion/expiry removes the complete in-memory session and upload spool; stale results cannot recreate it. `revision` increments on accepted mutations and current result publication; stale/discarded results do not increment. `analysis_revision` scopes learning-need IDs. Learning decisions/preferences update through recommendations without changing `analysis_revision`; CV/profile replacement invalidates current analysis. Use exact ETag/If-Match comparison and serialize or atomically compare mutations. Process restart loses sessions; one worker is mandatory. Remove request buffers/spools on all denial/error paths.

Owner-approved parser bounds (2026-12-03): 10 MiB upload, 10 PDF pages, 50 MiB decompressed DOCX, 50,000 extracted CV characters and 15,000 JD characters. Enforce before model calls. Internal no-permanent-CV/result retention is approved; external provider handling/retention and consent are pending verification.

## Indexes and integrity

Expected access patterns: active courses by `permission_status`, `availability_status`, provider and review date; course-skill lookup by `skill_id`; aliases by normalized alias and language; provider permission status. Add indexes only for measured query paths. Foreign keys must prevent dangling course/provider/skill mappings. Exclude inactive, stale, unpermitted or unavailable records at the repository boundary.

## Migration and seed rules

Use SQLAlchemy 2.x and Alembic for the `career` schema only. Better Auth owns its generated schema through its documented generator/CLI; pin and verify version, adapter, plugin schema, schema placement and migration procedure before creating migrations. Keep owners and migration histories separate, and review cross-schema connection/search-path behavior. Seed only reviewed synthetic development data clearly separated from production seed and never copied to a live catalog. Historical research found eight Saylor candidates, zero permitted records and eight unresolved permissions; Microsoft Learn is a candidate source, not an integrated provider or approved catalog. `Catalog readiness: PENDING_VERIFICATION`.

## Known limitations

The career models and initial Alembic migration exist, but no physical schema has been applied or validated against PostgreSQL. Better Auth generated schema, account/provider-token lifecycle, active-session verification and cross-runtime cleanup remain unverified runtime gates. Internal retention policy and account-deletion outcome are approved, but runtime enforcement is not verified. Course permission evidence, refresh cadence, status lifecycle and exact metadata constraints need source-owner review. In-memory session state provides no multi-worker support or crash recovery. Do not add career user/history tables; authentication identity data belongs only in Better Auth-owned `auth`.
