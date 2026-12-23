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

Use type-aware Oxlint with the [supported Effect backend](/docs/references/technologies/tsrs). Extend `@cloudflare/oxlint-config` and the recommended Effect preset with explicit safety rules. Apply safe fixes and fail on remaining errors.

[Check the actual diagnostics](/docs/concepts/automated-checks#enforce-supported-architectural-boundaries) in source and tests. Keep full TypeScript checking separate. See [Mono's configuration](https://github.com/urban/the-stack-mono/blob/main/tooling/defaults/oxlint.ts) for an example.
