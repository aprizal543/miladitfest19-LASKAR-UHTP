# Team Responsibilities

The application has exactly two developers. The repository is shared; module ownership keeps work focused while API and integration decisions remain collaborative.

## Aprizal

**Role:** Team Leader, Technical Lead, Backend and AI Engineer.

**Ownership:** `backend/`, `auth-service/`, backend architecture, FastAPI REST API, document parsing, AI Engine and prompt engineering, evidence validation, authentication and authorization, database and migrations, skill matching and skill-gap logic, recommendation algorithms, backend testing and security, and integration coordination.

## Khairul Anuar

**Role:** Frontend Engineer.

**Ownership:** `frontend/`, frontend architecture, UI/UX implementation, design system implementation, authentication interface, five-stage user workflow, API consumption, responsive and accessibility implementation, frontend testing, and browser integration testing.

Khairul uses his own AI coding agent. The shared root/module instructions and canonical docs provide the complete product and engineering context; a separate master prompt is not required.

## Shared responsibilities

- Review the canonical API contract and agree on any semantic change before implementation.
- Coordinate cross-module integration and bugs without editing another owner's module unannounced.
- Run integration testing and final MVP verification.
- Confirm demo and submission readiness using actual evidence.

## Collaboration strategy

Use short-lived, focused feature branches named for the module or task. Keep commits scoped and reviewable. Merge without rewriting shared history; fetch and inspect the target branch before integrating, resolve conflicts with the affected owner, and never force-push. Backend and frontend can proceed in parallel when the contract and interface assumptions are clear. Record shared decisions in the decision log and development log. Avoid complex Git Flow and additional role assignments.
