---
name: tsrs
role: Run strict TypeScript checks and type-aware linting in Rust with fast mode.
principles:
  - id: early-feedback
    reason: Faster checks shorten the correction loop for people and agents.
resources:
  - label: TSRS setup
    href: https://github.com/oxc-project/tsrs
    description: Inspect the Rust TypeScript checker and Oxlint backend.
  - label: Fast-mode behavior and compatibility
    href: https://github.com/oxc-project/tsrs/blob/main/docs/USAGE.md
    description: Review the preset and documented diagnostic differences.
  - label: Effect wrapper compatibility
    href: https://github.com/Effect-TS/tsgo
    description: Match the published wrapper to its supported tsrs and Oxlint versions.
related:
  - typescript
  - effect-tsgo
  - oxlint
---

Run `tsrs --noEmit --fast` for each owned tsconfig. Keep any framework checks the project needs. A file selected for linting may cover only part of a TypeScript program.

Match the supported TSRS and Oxlint versions in the Effect wrapper. Use the same backend for checking and patched linting. Document any prerelease exception and revisit it on upgrades.

Set `--tsrs-lint` to your verified backend. Compare [Mono's scripts](https://github.com/urban/the-stack-mono/blob/main/package.json) with [its pins](https://github.com/urban/the-stack-mono/blob/main/pnpm-workspace.yaml). Investigate differences in recursive types or checking order with `--fast false` and `TSRS_FAST=0`.
