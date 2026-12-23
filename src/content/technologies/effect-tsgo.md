---
name: "@effect/tsgo"
role: Enforce Effect-aware correctness and coding standards in TypeScript projects.
resources:
  - label: Setup and diagnostic catalog
    href: https://github.com/Effect-TS/tsgo
  - label: Oxlint integration guide
    href: https://github.com/Effect-TS/tsgo/blob/main/docs/README.md
catalog:
  order: 5
  slugs:
    - effect-tsgo
  role: Catch Effect mistakes in the editor and during linting.
---

Run Effect diagnostics in the editor and the root check. Block floating Effects, lost promises, missing services and unsafe error handling because they can hide failures. Keep migration and style suggestions advisory.

Test the [supported toolchain](/docs/references/technologies/tsrs) with a cast that hides a required service. Check that the real command rejects the cast and accepts the version that provides the missing Layer.
