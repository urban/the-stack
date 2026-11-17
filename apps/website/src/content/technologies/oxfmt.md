---
name: Oxfmt
role: Write consistent formatting automatically as part of pnpm check.
principles:
  - id: early-feedback
    reason: Automatic formatting removes mechanical corrections from the agent feedback loop.
resources:
  - label: Oxfmt guide
    href: https://oxc.rs/docs/guide/usage/formatter.html
    description: Learn the formatter’s workflow and supported features.
  - label: Formatter configuration
    href: https://oxc.rs/docs/guide/usage/formatter/config.html
    description: Define the project’s shared formatting choices.
related:
  - oxlint
  - anti-slop
  - lefthook
---

Oxfmt keeps mechanical style decisions out of reviews. `pnpm format` writes formatting changes directly, and `pnpm check` runs it automatically before linting, type checks, and tests. This website enables Oxfmt’s Astro support with `@astrojs/compiler-rs` so templates are formatted too.

## When to use it

**Start here.** Automatic formatting is required for maintained Stack projects. Use one formatter that covers the project’s source formats; an effective existing formatter can satisfy this convention.

**Adoption trigger.** Add Oxfmt when the project needs a formatter and its file formats are supported. Configure `format` to write changes, and keep it in the root feedback loop rather than asking agents to correct style warnings manually.

**Cost to own.** Own one configuration and deliberate migration churn; avoid overlapping formatters on the same files.
