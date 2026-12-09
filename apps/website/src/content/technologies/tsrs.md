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

The Stack prefers tsrs, the Rust port of the TypeScript 7 checker, with fast mode
for shorter agent feedback loops. Run `tsrs --noEmit --fast` for every owned
tsconfig. It checks types without changing the application's build tool.

Type-aware Oxlint can use the same Rust engine. Effect applications use
`TSRS_FAST=1 effect-tsgo --tsrs-lint=<pinned-version> oxlint --type-aware`
to retain Effect-specific diagnostics. The wrapper's package name does not
require running Go. Keep correctness errors blocking and style advice advisory.

Lint selection can omit files included by a tsconfig. Even with `--type-check`,
retain separate full-program checks for source, tests, and tooling. Keep any
framework-specific diagnostics as well.

Fast mode preserves configured strictness but can change diagnostics and exit
status in recursive-type and checking-order cases. Compare discrepancies with
`tsrs --noEmit --fast false`; set `TSRS_FAST=0` for a lint-backend comparison.
Measure time and peak memory on the project rather than assuming an upstream
benchmark ratio applies.

## Compatibility exception

On December 8, 2026, the newest published mutually supported combination is
`@effect/tsgo` **0.74.2**, tsrs **7.1.0-beta.tsrs6**, and Oxlint **1.95.0**.
The wrapper does not yet support npm's newer tsrs **7.1.0-rc.2** or Oxlint
**1.97.0**. This repository has an approved temporary prerelease/version exception.
Pin that same tsrs version for standalone checking and the explicit Effect lint
backend. The normal Rust path does not need `oxlint-tsgolint`.

Resolve releases again at adoption time using the published wrapper's supported
versions, not an unreleased main-branch README. Consumer projects approve their
own exception. Revisit the pins when the wrapper supports newer companions or
a compatible stable tsrs ships. Verify rule enforcement and full file coverage
after upgrades; an installed package alone does not establish either.

## When to use it

**Start here.** Use direct scripts and the supported fast preset before adding
thread tuning, memory controls, or task caching.

**Adoption trigger.** Preferred for maintained Stack TypeScript projects with
an approved compatible prerelease/version exception while needed.

**Cost to own.** Pin a supported toolchain, investigate diagnostic differences,
preserve framework coverage, and measure the resulting feedback loop.
