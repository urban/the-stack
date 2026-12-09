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

**Shared application test path:** Vitest with `@effect/vitest` for service provision, controlled time, scoped cleanup, and operational tests. Pure rules use ordinary assertions. Supply controlled implementations through production contracts instead of mocking private modules.

| Modality                        | Responsibility                                                                               |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| Pure/property tests             | Rules, invariants, and transition properties; use Effect Arbitrary for schema-derived cases. |
| Effect-aware tests              | Typed outcomes, dependencies, deadlines, cancellation, and cleanup.                          |
| Story                           | Update transitions and requested Commands.                                                   |
| Scene                           | Rendered interactions and visible outcomes.                                                  |
| Play                            | Composed components and Commands under the runtime.                                          |
| Playwright-backed browser tests | Navigation, focus, accessibility, and browser APIs.                                          |
| Real provider tests             | SQLite, process, and platform guarantees substitutes cannot prove.                           |

Use Vitest Browser Mode's Playwright provider for application browser checks. The publishing site's existing runner setup is recorded in its README. Keep test tasks focused on capability guarantees and include affected consumers when contracts change. Runner and helper peers must be compatible. See [Checks and feedback](/docs/concepts/automated-checks) for the complete gate and runtime evidence.
