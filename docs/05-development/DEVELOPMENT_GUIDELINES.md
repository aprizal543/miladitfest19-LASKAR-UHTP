# Development Guidelines

These guidelines coordinate work by the two developers in the official monorepo. Module ownership and shared responsibilities are defined in [Team Responsibilities](TEAM_RESPONSIBILITIES.md).

## Collaboration

- Aprizal owns `backend/` and `auth-service/`; Khairul Anuar owns `frontend/`.
- Keep feature branches focused and commits reviewable. Fetch and inspect shared branch state before merging. Use non-destructive merges; never force-push or rewrite another developer's work.
- Coordinate edits that cross module boundaries. The canonical shared contract is `docs/03-api/openapi-contract.yaml`; do not maintain a second copy.
- Record product/architecture changes in [Decision Log](DECISION_LOG.md), and record implementation/test evidence in [Development Log](DEVELOPMENT_LOG.md).

## Contract changes

The current contract is `0.3.0-rc.2`. Product Owner approval is recorded; Khairul review and joint freeze remain pending. Before a semantic API change, agree across backend and frontend owners, update prose and YAML together, preserve requirement traceability, and review compatibility. Do not generate clients or claim the contract is frozen before joint approval.

## Implementation and verification

- Start application implementation from zero source code. Historical repositories and rehearsal workspaces are read-only references; do not copy code, migrations, fixtures, generated clients, build artifacts, dependencies, secrets, or Git history.
- Preserve approved product scope, technology, architecture, design, privacy, and security requirements. Resolve conflicts through the decision log; do not invent product-owner or organizer approval.
- Use synthetic CV/JD for AI verification until provider terms and separate user consent are satisfied. Never log raw CV/JD, extracted personal data, credentials, tokens, prompts, or model responses.
- Run focused tests for changed behavior, contract tests at integration points, and the relevant lint/type/format checks once configured. Report actual commands and outcomes; documentation review alone is not a passing application test.
- Keep historical rehearsal results clearly labeled as historical and fixture-specific. They are not official implementation or production evidence.

## Completion evidence

A change is complete when acceptance criteria are mapped to evidence, affected documentation/contracts agree, failure and empty states are considered, security/privacy constraints are met, checks are reported accurately, and the relevant owner reviewed it. See the [QA plan](../06-quality/QA_TEST_PLAN.md).
