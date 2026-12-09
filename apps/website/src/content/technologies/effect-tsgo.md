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
  - label: Automated checks and feedback
    href: /docs/concepts/automated-checks
    description: Understand the quality policy and how to prove that checks catch mistakes.
related:
  - typescript
  - tsrs
  - effect
  - oxlint
  - effect-language-service
catalog:
  order: 5
  slugs:
    - effect-tsgo
    - effect-language-service
  role: Required Effect-aware feedback for TypeScript, with a legacy language-service alternative.
---

Wraps native TypeScript, TSRS and Oxlint with Effect diagnostics, quick fixes and refactors. Every Effect application in The Stack applies this quality baseline in its root gate and editor; use its supported Rust tsrs backend with fast mode.

Use recommended rules with deliberate safety overrides. Apply safe repairs automatically and keep unresolved correctness diagnostics blocking. Verify that incorrect examples fail and their corrected forms pass. Resolve compatible compiler and plugin releases before adoption. Use an explicit `--tsrs-lint=<pinned-version>` with `TSRS_FAST=1` so linting retains Effect diagnostics on Rust. The [TSRS reference](/docs/references/technologies/tsrs) records the current prerelease/version exception.

## When to use it

**Start here.** Keep equivalent existing diagnostics only when they enforce the full Stack baseline; prefer its supported Rust tsrs backend with fast mode.

**Adoption trigger.** Required for every Stack project: extend recommended with the bundled safety rules, preserving framework and test coverage.

**Cost to own.** Verify published versions, schema, rule severities and failing exit codes; document scoped exceptions.
