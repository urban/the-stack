---
name: tsrs
role: Run strict TypeScript checks and type-aware linting in Rust with fast mode.
resources:
  - label: TSRS setup
    href: https://github.com/oxc-project/tsrs
  - label: Fast-mode behavior and compatibility
    href: https://github.com/oxc-project/tsrs/blob/main/docs/USAGE.md
  - label: Effect wrapper compatibility
    href: https://github.com/Effect-TS/tsgo
---

Run `tsrs --noEmit --fast` for each owned tsconfig. Keep any framework checks the project needs. A file selected for linting may cover only part of a TypeScript program.

Match TSRS and Oxlint to the [Effect wrapper](/docs/references/technologies/effect-tsgo). Set `--tsrs-lint` to the same verified backend. Document prerelease exceptions and revisit them on upgrades.

If checking order or recursive types produce different results, compare with `--fast false` and `TSRS_FAST=0`.
