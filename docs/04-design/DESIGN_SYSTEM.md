# Swiss Light Precision Design System

**Version:** 0.3 (R1 RC1)<br>
**Status:** Product direction approved; exact font mapping, implementation and accessibility checks pending<br>
**Owner:** Khairul Anuar (frontend), aligned with approved product requirements<br>
**Purpose:** Canonical visual tokens and interaction principles.<br>
**Requirements:** NFR-UX-001; design constraints in [UI/UX specification](UIUX_SPECIFICATION.md).<br>
**Related:** [Frontend handoff](FRONTEND_HANDOFF.md), [UI/UX specification](UIUX_SPECIFICATION.md), [QA plan](../06-quality/QA_TEST_PLAN.md).

## Visual direction

Premium minimalist SaaS: light-first, editorial typography, functional, accessible. White is the dominant surface. Near black is primarily for type and icons. Neon lime marks primary action, active navigation, selected controls and restrained emphasis. The 60/30/10 principle guides composition; it is not a measured or rigid surface allocation.

## Tokens

| Role | Value | Use |
|---|---|---|
| Pure white | `#FFFFFF` | Primary surface |
| Near black | `#121212` | Primary text, icons, strong emphasis |
| Neon lime | `#C6FF00` | Primary CTA, active navigation, selected control, restrained accent; pair with near-black text |
| Workspace | `#F7F8F5` | App canvas |
| Muted surface | `#F3F4F2` | Subtle secondary surface |
| Border | `#E4E7E1` | Dividers and control boundaries |
| Secondary text | `#5F645D` | Supporting text; validate contrast at actual size |

Evidence states must use accessible semantic colors plus visible text and a distinguishable icon/shape. Candidate colors from historical design metadata: success `#2F7D5A`, warning `#8A5A00`, error `#B42318`, uncertainty `#5B5B5B`; verify contrast in the built UI before release. Never use lime for body text on white or color as the only state cue.

## Typography, spacing and shape

- Primary font: **Plus Jakarta Sans**, explicitly approved by the Product Owner on 2026-12-03. The visual reference also mentions a Geist scale; it does not override the primary font choice. Actual font asset/loading remains `PENDING_VERIFICATION`; verify before visual sign-off.
- Use a clear editorial hierarchy and concise left-aligned Indonesian copy. Avoid extra-small dense text.
- Use an 8-point spacing system (common steps: 8, 16, 24, 32, 48); adapt gutters responsively.
- Border radius approximately 6–10 px. Keep surfaces flat and restrained; use borders and spacing for hierarchy.
- Mobile-first layouts. Preserve readable line lengths and keyboard focus at every breakpoint.

## Component behavior

- Primary button: lime fill, near-black label, visible focus; only one dominant primary CTA per view.
- Secondary button: clear neutral outline/fill and visible focus.
- Inputs: persistent visible label, helper text, inline error and keyboard focus; do not rely on placeholder as label.
- Evidence status: text + icon/shape + semantic color; include source excerpt and rationale where relevant.
- Workflow stages: explicit current/completed/upcoming state and accessible text, not progress percentage.
- Tables: full-width evidence table on desktop; transform into readable stacked evidence cards on mobile with field labels preserved.
- Deletion: explain scope and require a clear confirmation action; provide cancel path and focus management.

## Accessibility target

Target WCAG 2.2 AA. Verify text contrast, non-text control contrast, keyboard access, logical headings/focus, labels/errors, screen-reader state, 44 px touch intent, reduced motion and zoom/reflow. This design description and screenshots are not conformance evidence. Mobile visual approval and accessibility audit remain pending.

## Anti-patterns

Avoid generic AI visuals, excessive rounded cards, gradients, glassmorphism, sparkle/chatbot motifs, fake metrics, decorative components without purpose, fictional users or account details, fabricated course records, hiring/ATS/employability scores and unverified privacy/security claims. Use neutral loading states, not invented percentages.

## Reference assets and limitations

Historical design captures were not imported into this clean-start repository. They contained synthetic sample content and were not approved responsive references. The written Swiss Light Precision direction and tokens in this document are canonical; use the historical documentation repository only as a reference if needed. Do not reuse historical image or implementation artifacts unless organizers explicitly permit reuse. Mobile visual approval and accessibility conformance remain pending. See [UI/UX specification](UIUX_SPECIFICATION.md).
