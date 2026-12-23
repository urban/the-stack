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

## Verify diagnostics

Run valid and invalid examples through the patched command without fixes, including tests. Check the file, rule and severity for dropped Effects, lost promises, missing services and unsafe assignments. An unrelated error proves nothing.

For [workspace boundaries](/docs/references/technologies/pnpm#declare-dependencies-where-they-run), resolve relative imports, exports and re-exports in source, tests and configuration. Check that browser contracts exclude database drivers and fixtures cannot reach live transports. Keep full type checking separate.
