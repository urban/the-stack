---
name: anti-slop
role: Opinionated rules that catch recurring patterns in agent-written code.
principles:
  - id: early-feedback
    reason: Automated local rules catch recurring problems before review.
  - id: functional-composition
    reason: Required Effect rules reinforce explicit services and readable matching rather than ad hoc conventions.
resources:
  - label: Rules and vendoring guide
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

The Stack uses a traceable snapshot of anti-slop as a companion to type-aware Oxlint in target application projects. Its generic and Effect-specific rules turn recurring corrections into repeatable checks. The informational website explains that policy; it does not ship the snapshot or an installer.

<p class="note">Inspect the upstream rule implementations and their analysis limits before adopting them. Preserve licensing and provenance. Public packaging of The Stack’s configuration and snapshot is outside this release.</p>

## When to use it

**Start here.** Do not omit the compatible vendored snapshot or required rules. Preserve local customizations without weakening the Stack baseline.

**Adoption trigger.** Required for every Stack project: install the Stack-owned plugin with compatible Oxlint and enable generic and Effect-specific rules. Explain AST-analysis limits.

**Cost to own.** Review rule coverage and false positives; maintain compatible plugin versions, source provenance, licensing, local policy, and customizations.
