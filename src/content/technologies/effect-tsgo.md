---
name: "@effect/tsgo"
role: Enforce Effect-aware correctness and coding standards in TypeScript projects.
principles:
  - id: early-feedback
    reason: Finds Effect-specific mistakes in the editor and command-line checks.
  - id: valid-states
    reason: Diagnostics help preserve precise error and context channels instead of silently weakening them.
resources:
  - label: Setup and diagnostic catalog
    href: https://github.com/Effect-TS/tsgo
    description: Read setup instructions, severity controls, and the supported-version table.
  - label: Oxlint integration guide
    href: https://github.com/Effect-TS/tsgo/blob/main/docs/README.md
    description: Check how Effect diagnostics integrate with type-aware linting.
  - label: Checks and feedback
    href: /docs/concepts/automated-checks
    description: Understand the quality policy and how to prove that checks catch mistakes.
related:
  - typescript
  - tsrs
  - effect
  - oxlint
catalog:
  order: 5
  slugs:
    - effect-tsgo
  role: Catch Effect mistakes in the editor and during linting.
---

Use Effect diagnostics in the editor and the root check. Block floating Effects, lost promises, missing services and unsafe error handling. Keep migration and style suggestions advisory.

Test the [supported toolchain](/docs/references/technologies/tsrs) with a cast that hides a required service. Check that the real command rejects the cast and accepts the version that provides the missing Layer.
