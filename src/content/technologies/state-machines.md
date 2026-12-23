---
name: State Machines
role: Coordinate backend workflows with explicit states, events, and transitions.
principles:
  - id: valid-states
    reason: Explicit states and permitted transitions constrain the behavior your model allows.
  - id: explicit-behavior
    reason: A state machine chooses when to act. Effect runs the work.
  - id: shared-understanding
    reason: A transition table lets a team review what each state permits.
  - id: bounded-work
    reason: Workflow deadlines limit the time available for individual attempts.
resources:
  - label: Finite-state machines
    href: https://en.wikipedia.org/wiki/Finite-state_machine
    description: Learn states, input events, transitions, and transition tables.
  - label: Introduction to statecharts
    href: https://statecharts.dev/
    description: Explore hierarchical and parallel states, visual models, and their tradeoffs.
related:
  - effect
  - effect-ui
catalog:
  order: 3
  slugs:
    - state-machines
  role: State machines make workflow states, events, transitions, and recovery explicit.
---

Keep a simple sequence in Effect. Introduce explicit states when the next permitted action depends on prior events, ordering or recovery. Start with a typed reducer. Add hierarchy when several states share a rule.

A workflow decides when work may start and whether to recover. Effect runs each [bounded operation](/docs/concepts/execution-policies) and reports the result. Keep guards synchronous and free of I/O. Remove old flags and loops when the model takes over.

If the workflow must survive a restart, persist its identity and progress. Specify who resumes it and how to reconcile an interrupted action. See [human approval](/docs/concepts/agent-workflows) for a durable wait.
