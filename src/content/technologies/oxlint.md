---
name: Oxlint
role: Apply safe lint fixes and enforce required type-aware rules.
resources:
  - label: Oxlint guide
    href: https://oxc.rs/docs/guide/usage/linter.html
  - label: Type-aware linting
    href: https://oxc.rs/docs/guide/usage/linter/type-aware.html
catalog:
  order: 6
  slugs:
    - oxlint
    - oxfmt
    - anti-slop
  role: Type-aware linting with the Cloudflare preset and Effect diagnostics, alongside automatic source formatting.
---

Use type-aware Oxlint with the [supported Effect backend](/docs/references/technologies/tsrs). Extend `@cloudflare/oxlint-config` and the recommended Effect preset. Add a rule when it catches a distinct failure. Apply safe fixes and fail on remaining errors.

[Check the actual diagnostics](/docs/concepts/automated-checks#enforce-supported-architectural-boundaries) in source and tests. Linting selected files cannot replace checking the full TypeScript program.
