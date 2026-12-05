# Official Hackathon Roadmap

This is the proposed implementation baseline. Mark a stage complete only when implementation or test evidence supports it. Work in `backend/` and `frontend/` can proceed in parallel where shared contract dependencies allow.

| Stage | Scope | Lead / coordination | Completion evidence |
|---|---|---|---|
| H0 | Monorepo and shared documentation | Aprizal; shared review | Documentation validation and remote repository verification |
| H1 | Environment, agent skills, and contract alignment | Aprizal and Khairul | Reproducible local setup; skill setup handled separately; joint contract review recorded |
| H2 | Early AI, authentication, and database risk verification | Aprizal; Khairul for auth/UI integration assumptions | Synthetic provider check, auth/JWKS/session check, and database/migration check documented |
| H3 | Core backend and parallel frontend implementation | Aprizal backend; Khairul frontend | Focused implementation evidence in each owned module |
| H4 | Business logic and recommendation engine | Aprizal; Khairul reviews UI/API impacts | Deterministic rule tests and catalog eligibility evidence |
| H5 | Full frontend/backend integration | Joint | Contract and end-to-end integration evidence |
| H6 | Functional, AI, security, and browser QA | Joint | QA plan results, defects resolved, privacy/security verification |
| H7 | Deployment, demo, and submission readiness | Joint | Deployment check, demo path, and submission materials verified |

Avoid milestones that only repeat administrative preparation. Keep the work within the approved MVP. Adapt task order to access and verification dependencies without implying that a blocked check passed.
