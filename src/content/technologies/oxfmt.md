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

Run Oxfmt through `pnpm format` before linting and again after automatic lint fixes. Share one config across maintained source files. Inspect the resulting diff so unrelated edits stay out of the change.
