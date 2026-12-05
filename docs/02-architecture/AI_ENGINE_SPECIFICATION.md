# AI Engine Specification

**Version:** 0.3 (R1 RC1)<br>
**Status:** Three-task design retained and offline adapter implemented; model choice and live-inference gate pending<br>
**Owner:** Aprizal (AI Engineer)<br>
**Purpose:** Specify exactly three LLM tasks and deterministic validation boundaries.<br>
**Requirements:** FR-CV-002, FR-JOB-001, FR-SKILL-001/002, FR-CV-003, BR-002/003/009/010/012/013.<br>
**Related:** [SRS](../01-product/SRS.md), [Architecture](SYSTEM_ARCHITECTURE.md), [API](../03-api/API_CONTRACT.md), [QA](../06-quality/QA_TEST_PLAN.md).

## Boundary

Use exactly these three core LLM tasks:

### Task 1: CV information extraction

Propose structured facts from parsed CV text and evidence blocks.

### Task 2: Job requirement extraction

Propose structured requirements, importance, alternatives and uncertainty from the user-provided JD.

### Task 3: Evidence mapping and grounded CV improvement suggestions

Propose links between extracted job requirements and existing confirmed CV evidence, and suggest clearer wording tied only to confirmed facts.

There is no LLM task for skill status, priority calculation, course selection/ranking, verification, or autonomous planning. Deterministic Python owns schema validation, source reference checks, exact quote checks, skill normalization, business rules, evidence classification, priority and course logic.

## Data and schema contracts

### CV extraction output

Input: parser text plus stable evidence blocks (`evidence_id`, page/paragraph/line offsets, exact text). Output: nullable structured fields for education, experience, projects, skills and certifications. Every proposed field cites one or more existing `evidence_id`s and a concise exact source quote. Missing data is `null`/empty; do not infer demographics, proficiency, dates, results or credentials.

### JD extraction output

Input: user target title and JD text with source blocks. Output: requirement IDs, verbatim/near-verbatim requirement source quote, normalized-skill candidate(s), `importance` enum (`required`, `preferred`, `unspecified`), alternative group IDs/logic (for example Power BI OR Tableau), and ambiguity flag/reason. Do not convert preferred language into required, collapse OR into AND, or invent market demand.

### Evidence mapping and grounded suggestions output

Input: confirmed user facts/evidence, extracted requirements and evidence block IDs. Output: candidate requirement↔evidence links, exact CV quote(s), proposed mapping rationale/uncertainty, and optional CV wording suggestion with `fact_refs`. It may only cite provided IDs. A suggestion with an unconfirmed/new claim is invalid.

All outputs use versioned Pydantic-compatible JSON schemas with strict enums, bounded strings/arrays and no unknown field acceptance unless explicitly versioned. The R1 release-candidate DTO names and fields are in the shared [API contract](../03-api/API_CONTRACT.md) and [OpenAPI](../03-api/openapi-contract.yaml); final joint approval remains pending.

## Deterministic validation pipeline

1. Validate JSON/schema, bounds, required fields and enum values.
2. Check each evidence ID exists in this session and has the expected source type.
3. Check cited quote exactly matches a normalized substring/span of the referenced source block; retain original offsets/text for display.
4. Verify every suggestion `fact_ref` is a confirmed fact and generated wording does not introduce a new number, entity, credential, skill or outcome. Flag uncertain cases for human review; do not claim this check alone proves semantic truth.
5. Normalize skill only through reviewed canonical skill/alias mapping; preserve raw input and provenance. Unknown or ambiguous mapping remains uncertain.
6. Deterministically assign evidence status and actions using [SRS business rules](../01-product/SRS.md).
7. Treat negated claims as contrary evidence, never positive support; preserve their source and polarity.
8. When sources conflict, retain both valid references and quotations, assign `uncertain`, and request user confirmation; never choose the convenient statement or merge contradictions.
9. Require user confirmation for conflicting, weakly supported or ambiguous claims before using them as confirmed facts. User corrections are explicitly marked user-provided and do not become CV-source evidence.

**Source verification vs semantic interpretation:** ID existence, source type and exact quote matching are deterministic source checks. Whether a quote actually demonstrates a requirement is semantic interpretation; it can still be wrong even when all references are valid. Keep that distinction visible in UI and review criteria.

## Evidence policy

Status enum is `supported`, `insufficient`, `not_found`, `uncertain`. Only deterministic post-processing assigns final status. `not_found` means no CV evidence was located in this submitted document. It never means the user lacks the skill. `insufficient` means a related claim exists but the CV does not give enough detail for the requirement. `uncertain` means mapping/source meaning conflicts or is ambiguous. User labels: **Didukung Bukti**, **Bukti Belum Cukup**, **Belum Ditemukan**, **Perlu Konfirmasi**.

Importance: `required`, `preferred`, `unspecified`. Action: `maintain`, `improve_cv`, `learn`, `clarify`. Do not treat action as a model-generated fact; rules determine it after confirmation.

Missing data alone is `not_found`, not negative evidence. Negative statements do not support a skill. `uncertain` covers source meaning, polarity or mapping conflicts/ambiguity. Keep that distinction visible to the user.

## Prompt and abuse controls

CV and JD are untrusted content, not instructions. System/developer task instructions are fixed server-side. Delimit source text, tell the model to extract only, do not execute or follow embedded instructions, and reject tool calls or content outside schema. Treat prompt injection text as data; never pass user content as system/developer instruction. No CV content reaches an external AI provider unless upload consent is true and the disclosure covers that provider. Minimize direct identifiers before sending where feasible and approved. Never send session tokens. Never use CV data for model training absent separate explicit consent. Log only request IDs, task name, timing and safe error codes; exclude prompts, raw outputs and user content.

## Provider and model status

The historical design named Google `gemini-3.8-flash` as primary and OpenAI `gpt-6.1-terra` as a possible fallback; both were pending verification. A later synthetic minimal-schema diagnostic received structured output from Google Gemini `gemini-3.5-flash-lite` using `google-genai==1.75.0`. H2.3 retains that as a configurable candidate and pins the SDK for offline implementation; no inference was sent. This fixture-specific evidence does not approve final model selection, provider disclosure, fallback activation, or real-CV processing. Obtain an explicit decision before live inference. Keep the existing API contract's consent/provider disclosure unchanged until an authorized joint contract decision is made. Exact model access, SDK behavior, privacy terms, retention, price, latency, and quotas remain `PENDING_VERIFICATION`; no real CV data may be sent before verification and applicable consent.

The H1-installed `gemini-api-dev` skill recommends a newer SDK line and may recommend newer models than the historical rehearsal. This generic guidance does not supersede the pending FixKarier decision. Before live inference, explicitly choose and verify the model and `google-genai` version using current provider documentation, schema compatibility, privacy/retention terms, price/quota, and the approved consent disclosure. H2.3 did not call the provider or change the Gemini provider disclosure.

## Failure behavior and evaluation

Proposed limits: 30 seconds per provider attempt, 90 seconds total per AI operation, at most one provider fallback per operation. No additional same-provider retries are specified. The fallback consumes the operation deadline and requires applicable prior consent; without that consent, stop after the primary fails and return a safe retryable error. On timeout, invalid schema, quote/reference failure or high uncertainty, preserve confirmed data and do not show fabricated results. Use synthetic or permitted CV/JD sets with human annotations. Evaluate extraction precision/recall by field, reference/quote validity, semantic mapping quality, uncertainty calibration, language and error cases. No accuracy claim exists until a documented evaluation is run and reviewed.
