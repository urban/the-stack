---
name: State Machines
role: Coordinate backend workflows with explicit states, events, and transitions.
principles:
  - id: valid-states
    reason: Explicit states and permitted transitions constrain the behavior your model allows.
  - id: explicit-behavior
    reason: The statechart decides when to invoke work; Effect owns how that work executes.
  - id: shared-understanding
    reason: Visual, interactive models give product managers, developers, and coding agents a shared mental model grounded in the implementation.
  - id: bounded-work
    reason: Own workflow recovery budgets, expiry, and overload outcomes; Effect owns local attempt limits and operation deadlines.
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

**Use for coordinated lifecycles:** model states, events, guards, and transitions when ordering, waits, approvals, parallel phases, or recovery warrant an explicit model. Start with typed transitions or a reducer. Keep a simple sequential operation in Effect.

States represent behavior-changing distinctions. Use hierarchy to share meaningful policy; keep guards synchronous and free of I/O. The model owns workflow progression and broader deadlines. Effect executes bounded operations and reports outcomes. Remove displaced loops and flags when transitions become authoritative.

A statechart does not persist work automatically. Durable execution additionally needs stored identity/progress, restart ownership, and reconciliation around uncertain writes. A local extension can use SQLite and recovery on application reopen; remote execution requires separate host guarantees. Test interruption between an external action and its checkpoint before claiming repeat safety.

[Effect UI](/docs/concepts/effect-ui-integration) owns local frontend transitions; backend workflow state stays behind its capability contract. For an agent harness, use a [durable human decision](/docs/concepts/agent-workflows) when a wait must outlive the host. The workflow owns expiry, resumption and recovery. The agent can request review. Only an authorized person can supply the decision. Mono's optional Cluster host delivers the decision. The Notes writer rechecks permission and expiry and records a receipt with the rename.
