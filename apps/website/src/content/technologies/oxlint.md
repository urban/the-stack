---
name: Oxlint
role: Apply safe lint fixes and enforce required type-aware rules.
principles:
  - id: early-feedback
    reason: Fast rule checks shorten the gap between introducing a mistake and understanding it.
resources:
  - label: Oxlint guide
    href: https://oxc.rs/docs/guide/usage/linter.html
    description: Learn configuration, editor integration, and available rules.
  - label: Type-aware linting
    href: https://oxc.rs/docs/guide/usage/linter/type-aware.html
    description: Understand the extra type information and setup requirements.
related:
  - effect-tsgo
  - tsrs
  - oxfmt
  - anti-slop
  - lefthook
catalog:
  order: 6
  slugs:
    - oxlint
    - oxfmt
    - anti-slop
  role: Required type-aware linting and anti-slop rules, with automatic source formatting.
---

Oxlint provides The Stack’s required type-aware lint gate. `pnpm lint` applies safe fixes first, fails on unresolved diagnostics, and normalizes the formatting of repaired files. `pnpm check` includes it alongside strict compiler checks and tests.

Target Effect applications also require compatible Effect diagnostics. This
website uses the Effect-patched [tsrs backend](/docs/references/technologies/tsrs)
with `TSRS_FAST=1` and an explicit `--tsrs-lint` version. The recommended Effect
preset plus safety overrides keep correctness errors blocking while idiom and
migration warnings remain advisory. Existing TypeScript rules stay at error.

Keep separate `tsrs --noEmit --fast` checks for every owned tsconfig: lint
selection can omit files even with `--type-check`. Formatting is repaired
automatically; unresolved errors block the gate. A packaged application preset
remains outside this release.

## When to use it

**Start here.** Do not omit Oxlint or type-aware linting; preserve other tools only as complementary checks.

**Adoption trigger.** Required for every Stack project. Configure type-aware analysis and the Effect-patched runner with compatible versions; preserve compiler and behavior checks.

**Cost to own.** Review rule coverage, plugins, and false positives; retain compiler and behavior checks.
