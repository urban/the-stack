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

**Required:** the Stack's custom generic and Effect-specific lint rules alongside type-aware Oxlint. They turn recurring corrections into executable feedback. Preserve licensing, exact provenance, analysis limits, and rule tests; verify violations and supported corrections through the real gate.

The canonical implementation will be distributed in **`the-stack-mono/tools/anti-slop`**, together with its root configuration and verification. That reference is forthcoming; see [reference readiness](/docs/concepts/local-first-application#reference-readiness). This documentation repository explains policy and does not maintain another rule snapshot. Upstream links below provide source context, rather than a claim that the Stack's distribution is already available.
