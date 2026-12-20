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
catalog:
  order: 5
  slugs:
    - effect-tsgo
  role: Effect-aware diagnostics in the editor and type-aware gate through the supported Rust backend.
---

**Required:** Effect-aware diagnostics in the editor and root gate. Use the supported Rust TSRS/Oxlint integration, upstream recommended rules, and explicit safety overrides. Keep floating work, lost Promise work, missing requirements, and unsafe error/context handling blocking; keep migration/style advice advisory.

Verify rule names, severities, file coverage, and failing exit codes against the selected release. Prove representative mistakes fail and their corrections pass. Use the [TSRS compatibility policy](/docs/references/technologies/tsrs). See [Mono's lint rules](https://github.com/urban/the-stack-mono/blob/main/tooling/defaults/oxlint.ts) and [pinned versions](https://github.com/urban/the-stack-mono/blob/main/pnpm-workspace.yaml).

For example, compare a cast that erases the error or service channel with an implementation that handles the specific tagged failure and supplies the required Layer. Check the former fails the real gate and the latter passes. Pair diagnostics with [contract tests](/docs/concepts/automated-checks#verify-the-promises-at-their-owner) for incompatible brands and unexpected changes to public signatures.
