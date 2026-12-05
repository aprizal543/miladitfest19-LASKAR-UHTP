# Rehearsal Lessons Learned

This document carries forward engineering knowledge only. Historical implementation code, migrations, fixtures, generated clients, build artifacts, credentials, and Git history are excluded. All measurements below are limited to synthetic rehearsal diagnostics and are not official implementation results.

## A. Provider schema compatibility

Historical CV schema experiments:

| Schema | Observed result | What it establishes |
|---|---|---|
| Original CV schema, 830 bytes | Provider returned HTTP 400 `INVALID_ARGUMENT` | That request/schema was rejected. |
| Revised production-intended schema, 731 bytes | Offline verification completed; live request returned HTTP 503 | Offline checks passed; live schema acceptance remained unverified because the provider was unavailable. |
| Minimal diagnostic schema, 304 bytes, nesting depth 4 | Actual structured Gemini responses were received | This specific shallow diagnostic request was accepted. It does not prove production-schema compatibility. |

Use shallow provider-compatible schemas and keep them separate from internal domain contracts. Verify live schema acceptance early. Do not treat HTTP 503 as schema acceptance. Byte size alone does not guarantee provider compatibility.

## B. Extraction quality

The first successful live semantic diagnostic recorded 3 true positives, 2 false positives, and 3 false negatives: precision 60%, recall 50%, and F1 approximately 54.55%. A subsequent corrected diagnostic recorded six expected facts, six true positives, zero false positives, zero false negatives, and precision/recall/F1 of 1.00 for that fixture.

The corrected diagnostic was run `4ea61b4d37f34d3f845dbd19781d419b`, milestone `R8B76_MINIMAL_EXTRACTION_QUALITY_VERIFIED`. Provider/model: Google Gemini `gemini-3.5-flash-lite`; SDK `google-genai==1.75.0`; Pydantic `2.14.4`. Adapter latency was 3.375 seconds; end-to-end diagnostic latency 3.578 seconds; input 586 tokens; output 184 tokens. Unsupported claims, invalid evidence, and duplicate facts were zero.

These are results for one tested synthetic diagnostic fixture only. The before-and-after figures are not a controlled model-only comparison: redaction, prompt, and evaluator changed. They do not establish general model accuracy, full production-schema extraction, all three LLM tasks, full application success, production readiness, or official implementation.

Confirmed findings and lessons:

- Contact redaction incorrectly removed academic year ranges. Preserve academic and employment year ranges while redacting genuine sensitive contact data.
- The earlier prompt did not explicitly request one skill per fact or define canonical categories sufficiently. Extract each skill separately and use consistent category labels.
- The evaluator lacked explicit `skills` and `work` aliases. Normalize only explicit, reviewed aliases.
- Require source-supported evidence. Never fabricate qualifications, skills, dates, or achievements.
- Do not classify every rejected fact as a confirmed model hallucination. The raw rejected output from the first run was unavailable.
- Preserve predetermined evaluation ground truth. Distinguish model errors from parser, prompt, mapper, redactor, and evaluator errors.

## C. Provider failure handling

Keep failure categories distinct:

- HTTP 400: request or schema rejection.
- HTTP 429: quota or rate limit.
- HTTP 503: provider unavailable.
- Timeout.
- Invalid JSON.
- Mapping failure.
- Domain validation failure.
- Evidence-grounding failure.
- Unknown execution outcome.

Do not automatically change models or schemas after a provider availability failure. The historical candidates `gemini-3.8-flash` and `gpt-6.1-terra` were pending verification. The successful `gemini-3.5-flash-lite` diagnostic is evidence for an initial verification candidate, not an approved model selection. An explicit decision is required before implementation. Do not silently activate OpenAI fallback or alter provider disclosure.

## D. Quota management

Track actual provider remaining quota separately from the owner-authorized local request budget. Never invent quota information. Preserve Free Tier restrictions and explicit control over paid operations. Avoid repeating strict administrative gates when a safe synthetic test is explicitly authorized and possible.

## E. Execution reliability

A historical command-session loss left an inference outcome unknown. Persist minimal sanitized test evidence and identifiable run IDs; do not rely entirely on terminal output. Never repeat an unknown-outcome request merely to recover results. Never log raw real CV/JD content or sensitive data. Keep reliability mechanisms proportional to the hackathon MVP.

## F. Testing strategy

Historical final rehearsal recorded 293 tests passed, six database tests deselected, 47 focused tests passed, and Ruff lint/formatting plus dependency-lock checks passed. These are historical rehearsal results, not tests of this official repository.

For the official implementation, verify real provider integration, database runtime/migrations, and authentication interoperability early. Use synthetic CV/JD for AI tests until privacy gates pass. Test all three LLM tasks, API contracts, and focused behavior for each feature; fix failed tests before claiming completion. Avoid excessive infrastructure and repetitive diagnostic milestones. Report exactly which checks ran and their results.
