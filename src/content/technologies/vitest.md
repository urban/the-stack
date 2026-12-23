---
name: Vitest
role: Check observable behavior with focused automated tests.
principles:
  - id: early-feedback
    reason: Focused tests give quick evidence about behavior types cannot prove.
  - id: explicit-behavior
    reason: Tests make expected outcomes and regression scenarios executable.
  - id: trustworthy-system
    reason: Failure and recovery tests establish the guarantees of each shipped capability.
resources:
  - label: Vitest getting started
    href: https://vitest.dev/guide/
    description: Learn assertions, test structure, and local execution.
  - label: Browser Mode
    href: https://vitest.dev/guide/browser/
    description: Learn how browser providers fit into Vitest’s testing workflow.
  - label: Effect-aware Vitest helpers
    href: https://effect.website/docs/v4/api/vitest
    description: Use scoped tests, controlled time, and service implementations.
  - label: Effect Arbitrary
    href: https://effect.website/docs/v4/api/effect/Arbitrary
    description: Derive generated cases from Schema and check properties.
  - label: Playwright
    href: https://playwright.dev/docs/intro
    description: Verify browser-specific behavior through the selected provider.
related:
  - effect
  - effect-ui
  - sqlite
catalog:
  order: 7
  slugs:
    - vitest
  role: Vitest runs Effect-aware, UI, property, integration, and Playwright-backed browser checks.
---

Use Vitest for application tests. Plain assertions cover pure rules. Use schema-derived Arbitrary inputs to explore invariants and `@effect/vitest` for services, controlled clocks and scoped cleanup.

Test UI behavior with Story, Scene and Play. Use Vitest Browser Mode with Playwright for real browser guarantees. Keep provider tests for platform behavior that fixtures cannot establish.

The [verification guide](/docs/concepts/automated-checks#choose-the-check-that-matches-the-failure) maps failures to checks. Include affected consumers when contracts change.
