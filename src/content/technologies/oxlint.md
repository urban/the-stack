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
  role: Type-aware linting with the Cloudflare preset and Effect diagnostics, alongside automatic source formatting.
---

**Required:** type-aware Oxlint through the supported Effect-patched Rust backend. Run safe fixes first, normalize their formatting, then fail on unresolved errors. Keep separate full-tsconfig checks and behavior tests.

Extend `@cloudflare/oxlint-config` and the recommended Effect preset. Apply explicit safety rules as described in the [lint policy](/docs/references/technologies/anti-slop). Verify meaningful rejecting and accepting fixtures through the real command. Keep source/test coverage complete and exceptions narrow. See [Checks and feedback](/docs/concepts/automated-checks) for the required checks and [Mono's Oxlint configuration](https://github.com/urban/the-stack-mono/blob/main/tooling/defaults/oxlint.ts) for the rules.
