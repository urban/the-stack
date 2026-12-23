---
name: Vitest
role: Check observable behavior with focused automated tests.
resources:
  - label: Vitest getting started
    href: https://vitest.dev/guide/
  - label: Browser Mode
    href: https://vitest.dev/guide/browser/
  - label: Effect-aware Vitest helpers
    href: https://effect.website/docs/v4/api/vitest
  - label: Effect Arbitrary
    href: https://effect.website/docs/v4/api/effect/Arbitrary
catalog:
  order: 7
  slugs:
    - vitest
  role: Vitest runs Effect-aware, UI, property, integration, and Playwright-backed browser checks.
---

Use Vitest for application tests. Plain assertions cover pure rules. Use schema-derived Arbitrary inputs to explore invariants and `@effect/vitest` for services, controlled clocks and scoped cleanup.

For [UI behavior](/docs/concepts/effect-ui-integration#hand-off-and-verify-workbench-changes), choose the check that exercises the relevant transition, rendering or command. Use Vitest Browser Mode with Playwright for real browser behavior.

[Match the test to the failure](/docs/concepts/automated-checks#choose-the-check-that-matches-the-failure). Verify provider guarantees against the real provider and include affected consumers when contracts change.
