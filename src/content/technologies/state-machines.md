---
name: State Machines
role: Coordinate backend workflows with explicit states, events, and transitions.
resources:
  - label: Finite-state machines
    href: https://en.wikipedia.org/wiki/Finite-state_machine
  - label: Introduction to statecharts
    href: https://statecharts.dev/
catalog:
  order: 3
  slugs:
    - state-machines
  role: State machines make workflow states, events, transitions, and recovery explicit.
---

Keep a simple sequence in Effect. Prefer state machines for coordinated backend workflows when prior events determine what can happen next. Start with a typed reducer. Add hierarchy when several states share a rule.

A workflow decides when work may start and whether to recover. Effect runs each [bounded operation](/docs/concepts/execution-policies) and reports the result. Keep guards synchronous and free of I/O. Remove old flags and loops when the model takes over.

If the workflow must survive a restart, persist its identity and progress. Specify who resumes it and how to reconcile an interrupted action. See [human approval](/docs/concepts/agent-workflows) for a durable wait.
