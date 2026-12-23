---
name: anti-slop
role: Background on preventing recurring mistakes in agent-written code.
principles:
  - id: early-feedback
    reason: Automated local rules catch recurring problems before review.
  - id: functional-composition
    reason: Required Effect rules reinforce explicit services and readable matching rather than ad hoc conventions.
resources:
  - label: Shared Oxlint preset
    href: https://github.com/cloudflare/oxlint-config
    description: Review the shared rules and overrides used by the reference.
  - label: Original rules and vendoring guide
    href: https://github.com/dmmulroy/anti-slop
    description: Read the rule rationale, analysis limits, and preservation-first update guidance.
  - label: Rule source
    href: https://github.com/dmmulroy/anti-slop/tree/main/src
    description: Inspect the implementation before adopting or customizing policy.
related:
  - oxlint
  - effect
  - oxfmt
---

The [Oxlint policy](/docs/references/technologies/oxlint) grew out of work on recurring mistakes in agent-written code. It replaced a vendored plugin.

Before retiring a local rule, try a representative violation and its correction under the new configuration. Keep any protection that catches a distinct problem. Include test overrides.
