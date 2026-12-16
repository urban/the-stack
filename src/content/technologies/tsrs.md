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

**Required checking path:** run `tsrs --noEmit --fast` for every owned tsconfig, with compatible Effect-aware tooling. Lint selection alone does not cover a full program. Preserve framework-specific checks where needed.

Use the same supported Rust version for standalone checking and the Effect-patched Oxlint backend with `TSRS_FAST=1` and an explicit `--tsrs-lint` version. The currently selected path requires a documented prerelease/version exception. Resolve the published wrapper's supported versions together and revisit the exception when compatible stable releases ship.

Fast mode can change diagnostics in recursive-type and checking-order cases. Investigate discrepancies with `--fast false` and `TSRS_FAST=0`; measure actual feedback time rather than assuming a benchmark gain. Check [Mono's dependency pins](https://github.com/urban/the-stack-mono/blob/main/pnpm-workspace.yaml) alongside its [root scripts](https://github.com/urban/the-stack-mono/blob/main/package.json).

Mono runs this root `lint` script in a POSIX shell with the tested pins. Match `--tsrs-lint` to the compatible backend in your own toolchain and verify the complete command again whenever the pins change.

```sh
TSRS_FAST=1 effect-tsgo --tsrs-lint=7.1.0-rc.3 oxlint --type-aware --fix . && pnpm format
```
