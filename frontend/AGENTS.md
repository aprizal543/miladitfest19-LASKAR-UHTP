# Frontend module instructions

Follow the shared [root AGENTS.md](../AGENTS.md), [frontend handoff](../docs/04-design/FRONTEND_HANDOFF.md), [design system](../docs/04-design/DESIGN_SYSTEM.md), and [UI/UX specification](../docs/04-design/UIUX_SPECIFICATION.md). Khairul Anuar owns this module and its implementation decisions, provided they preserve shared product requirements and the API contract.

Use React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, Lucide Icons, npm, and Playwright. Implement Indonesian product-facing text and the approved Swiss Light Precision white-dominant direction with Plus Jakarta Sans and existing brand tokens. Cover the landing page, Google login, dashboard, all five analysis stages, evidence visualization, learning priorities, course recommendations, grounded CV suggestions, loading/empty/error/session-expiry states, logout/deletion, responsive/accessibility behavior, API integration, and browser/E2E verification.

Google OAuth happens before CV upload and outside the five stages. Keep the FixKarier JWT in memory only; never place secrets in `VITE_*`. Consume only the canonical OpenAPI contract; contract approval is pending Khairul review and joint freeze. Do not invent API behavior or hardcode integrated analysis results. Do not edit backend/auth-service modules without coordination.
