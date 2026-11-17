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

<p class="note">Target Effect applications also require compatible Effect diagnostics. This static website uses Oxlint with oxlint-tsgolint, plus TypeScript and Astro diagnostics. It does not install Effect to lint a site that does not use it. Formatting is repaired automatically; unresolved lint failures block the gate. A packaged application preset remains outside this release.</p>

## When to use it

**Start here.** Do not omit Oxlint or type-aware linting; preserve other tools only as complementary checks.

**Adoption trigger.** Required for every Stack project. Configure type-aware analysis and the Effect-patched runner with compatible versions; preserve compiler and behavior checks.

**Cost to own.** Review rule coverage, plugins, and false positives; retain compiler and behavior checks.
