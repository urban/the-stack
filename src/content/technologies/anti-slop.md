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

The notes reference replaced its vendored anti-slop plugin with `@cloudflare/oxlint-config`, the recommended Effect preset, and explicit safety rules. New projects use this combination with type-aware Oxlint. Check for unexecuted Effects, lost promises, unsafe assertions, and missing service requirements through the actual project command.

The presets do not guarantee identical coverage to an older plugin. Before retiring a local rule, run a representative violation and a valid correction through the proposed configuration. Check overrides for test files as well as application code. Preserve any local enforcement that still catches a distinct problem.
