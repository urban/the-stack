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

**Required:** Oxfmt as the shared formatter. `pnpm format` writes repairs; the root gate runs it before linting and normalizes safe lint fixes afterward. Review automatic changes before handoff.

Keep one configuration for maintained source and verify support for its formats. The documentation website uses Effect UI and TypeScript. Exact configuration belongs with each executable repository.
