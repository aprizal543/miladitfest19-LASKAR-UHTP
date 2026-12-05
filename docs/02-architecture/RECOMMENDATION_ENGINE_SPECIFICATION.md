# Recommendation Engine Specification

**Version:** 0.3 (R1 RC1)<br>
**Status:** Proposed heuristic; four Saylor records verified on Neon development; production catalog remains unavailable<br>
**Owner:** Aprizal (AI / Data Engineering)<br>
**Purpose:** Define course eligibility, hard filters, deterministic ranking and empty states.<br>
**Requirements:** FR-COURSE-001/002, FR-PREF-001, BR-005…BR-008/014.<br>
**Related:** [Database](DATABASE_DESIGN.md), [SRS](../01-product/SRS.md), [API](../03-api/API_CONTRACT.md).

## Eligibility gate

Return course records only when all are true: metadata is verified; metadata use is permitted; provider and official source are known; URL is official and available; skill coverage is reviewed and relevant; record is active and not stale; required metadata is present for any hard user filter. Neon development now contains four permitted Saylor records for Python, JavaScript, SQL, and Microsoft Excel. This development catalog is not production data; no production branch was accessed or seeded. Historical research found zero permitted records before H5.

Only a current `analysis_revision` may supply learning-need IDs. The recommendation request must reference valid IDs from that revision and include explicit decisions. Reject unknown, stale, duplicated, or unrelated IDs. `willing_to_learn` is the only state eligible for course filtering; `already_mastered` maps to improving CV evidence, `needs_clarification` prompts the user, and `not_selected` returns no course. Missing CV evidence alone never triggers a course. Never use an LLM to invent, source, enrich or rank catalog records.

## Hard constraints and preference behavior

1. Maximum budget is always a hard ceiling when supplied. A free course can satisfy a zero budget only when price/access metadata verifies it.
2. Language is hard only when user marks it mandatory. If mandatory and language metadata is unknown or does not match, exclude the course.
3. Duration/time limit is hard only when user marks it mandatory. Unknown duration cannot satisfy a hard limit.
4. Difficulty is a ranking preference unless marked mandatory. Mandatory difficulty requires known matching metadata.
5. Never relax a hard filter. Return filter-specific empty state and let user decide whether to change it.

## Deterministic ranking heuristic

Rank eligible records with a configurable weighted sum. These weights are heuristics for ordering only, not measured probabilities and not a user-facing score:

`rank = 0.50 × skill_relevance + 0.20 × requirement_importance + 0.15 × difficulty_prerequisites + 0.10 × time_preference + 0.05 × language_preference`

Each component is in `[0,1]`; weights sum to 1.0.

| Component | Definition |
|---|---|
| Skill relevance (50%) | For each confirmed learning need, compare its skill or OR alternative names with reviewed `course_skills` links, using reviewed mapping strength if available; otherwise each matched skill contributes equally. For OR groups, a match to any one alternative can qualify; do not require all alternatives. No matching confirmed skill = ineligible. |
| Requirement importance (20%) | Weighted mean over linked job requirements: required `1.0`, preferred `0.6`, unspecified `0.5`. Preserve OR groups: matching one valid alternative can satisfy the group; do not require every alternative. |
| Difficulty/prerequisites (15%) | Mean of difficulty fit and prerequisite fit. Known preferred-level match `1.0`; adjacent level `0.5`; mismatch `0.0`. Prerequisites met `1.0`, known gap `0.0`. If a non-mandatory input/metadata value is unknown, that subcomponent is neutral `0.5` and the UI does not assert a match. |
| Time preference (10%) | With a soft time target, duration at/below target `1.0`; over target use `max(0, target / duration)`. If target or duration is unknown, neutral `0.5`. A mandatory duration limit is filtered first. |
| Language preference (5%) | Explicit soft preference match `1.0`, verified alternate language `0.0`, unknown either side `0.5`. Without a language preference, neutral `0.5`. Mandatory language is filtered first. |

Tie-breakers: higher skill relevance, then newer `metadata_verified_at`, then stable course UUID order. Do not expose numeric weighted score as skill mastery, probability or course outcome. Explain relevance using matched skill names, related requirement importance and known preference fits; identify unknown metadata.

## Missing data and result states

Missing values must remain `unknown`/NULL. For ranking only, a missing non-hard component uses neutral `0.5`; hard-filter unknown fails the filter. Skill relevance must be known and positive to qualify. Missing mapping strength means equal weight; never infer detailed course content from title alone. If required eligibility metadata is missing, exclude record and surface catalog-quality state for operators.

Result states: `needs_confirmation` (one or more candidate needs remain pending/uncertain), `no_learning_selected` (user made decisions but none is `willing_to_learn`), `catalog_unavailable` (no usable verified permitted catalog or catalog dependency unavailable), `no_eligible_course` (catalog exists but no result after skill/hard filters), `available` (eligible list). Decision updates are applied through the same recommendations operation and are returned by session GET; a new analysis invalidates all prior IDs. Empty results offer relevant guidance and user-controlled preference changes.

## Course metadata contract

Every catalog record includes title, provider, official URL, skill tags, difficulty, language, access price, duration, prerequisites, availability, permission/provenance, metadata verification time and next review time. Unknown field is explicitly unknown; any unknown mandatory-filter field excludes the record. Validate official URLs and availability on a recorded refresh schedule; exact schedule is `PENDING_DECISION`.

## Limits

Weights and subscore mappings are proposed configurable heuristics, not user-tested. No permitted production catalog currently exists, so ranking quality is unmeasured and course cards must not be fabricated. Provider permissions, catalog owner, refresh cadence and minimum accepted metadata completeness remain open dependencies.

## H5 development catalog verification

On 2026-12-05, four Saylor course records were added idempotently to Neon development: [CS105 Introduction to Python](https://learn.saylor.org/course/cs105), [PRDV401 Introduction to JavaScript I](https://learn.saylor.org/course/prdv401), [CS403 Introduction to Modern Database Systems](https://learn.saylor.org/course/cs403), and [PRDV004 Spreadsheets](https://learn.saylor.org/course/prdv004). Titles, access, durations, and skill coverage were reviewed against the linked official pages and syllabi. Saylor's course pages state that authored content, excluding final exams and third-party materials, is licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); the seed stores only minimal attributed metadata and links, and copies no course content. The permission basis and source URL are retained per record. A 30-day next-review timestamp is an operational seed default, not an approved catalog refresh policy. Neon testing remains empty; production was not accessed.
