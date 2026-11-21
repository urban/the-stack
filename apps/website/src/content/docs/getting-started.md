---
title: Getting started
description: Evaluate the approach and give your agent useful context. No installation required.
section: Start here
order: 1
---

Start with a real development problem: a correction you keep repeating, a dependency that is difficult to replace, or a workflow whose failure behavior is hard to follow.

## Read in this order

1. **[Values and principles](/docs/concepts/values-and-principles/):** understand the criteria behind the choices.
2. **[Application composition](/docs/concepts/application-composition/):** see how data, decisions, services, and state fit together.
3. **[Capability design in practice](/docs/concepts/capability-design/):** see contracts, reusable behavior and interactions, ownership, and verification in a reservation application.
4. **[Technology catalog](/docs/references/technologies/):** compare each tool’s role, simpler alternatives, and maintenance cost.
5. **[Automated checks](/docs/concepts/automated-checks/):** identify which mistakes can become executable feedback.

You do not have to adopt the entire toolbox to learn from it. Distinguish evaluating an idea from declaring a project aligned with all of The Stack’s application conventions.

## Read with your agent

Give your agent the [overview at `/llms.txt`](/llms.txt) and ask it to compare the approach with your project. A useful assessment identifies:

- What is already equivalent.
- Which recurring problem a proposed change would solve.
- The smallest useful change and its ownership cost.
- How to verify that the change actually helps.

Keep the first pass read-only. Reading these docs supplies context; it does not install tools, configure checks, or authorize changes in your project.

## Try one small slice

Choose one operation the product needs. Describe what it does, guarantees, and owns. Identify its callers, authoritative state, runtime dependencies, and the evidence needed for its guarantees.

Within the authorized task, implement a small runnable slice. Keep deterministic rules separate from I/O, supply operational dependencies explicitly, and give each authoritative fact and resource a clear owner. Add focused checks for concrete guarantees, demonstrate the expected interaction, and run the complete project gate before handoff.

Assess how much unrelated context a caller needs and how quickly the work reaches trustworthy confidence. Keep integration evidence for guarantees a substitute cannot prove. The [reservation design example](/docs/concepts/capability-design/) illustrates both behavior reuse and complete interaction reuse without requiring a universal package template.

Resolve current versions and compatibility before installing anything. The catalog is selection guidance, not a tested version matrix or an automated migration service.

For unfamiliar terms, use the [glossary](/docs/references/glossary/). For adoption questions, read the [FAQ](/docs/references/faq/).
