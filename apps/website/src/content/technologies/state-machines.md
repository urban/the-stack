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

Statecharts describe states, events, guards, and transitions. Prefer state machines for backend lifecycles with events, waits, approvals, parallel states, and recovery. Keep deterministic transformations as functions and sequential execution in Effect. Review success, failure, retry, and cancellation together. Give workflow state and policy clear owners. Visible transitions help people and coding agents make future changes easier to review and test.

State machines are a preferred modeling technique. Use typed states, events, and transition functions or a reducer; choose a library only when its benefits justify the dependency.

## When to use it

**Start here.** Keep sequential operational work in Effect. Model a state machine when the backend coordinates events over a lifecycle. Keep its internal state and event sequences private behind a supported workflow contract.

**Adoption trigger.** Use it for backend coordination involving waits, approvals, parallel states, or recovery transitions. Assign workflow decisions to the chart and execution details to Effect.

**Cost to own.** Own the event model and transition tests; a statechart does not provide persistence automatically.

## Model meaningful hierarchy

Workflow machines use parent states to share lifecycle behavior, policy, or invariants. Keep phase-specific exceptions in children and guards synchronous and free of I/O. Simple operations need no chart, and each asynchronous step does not need a state.

Effect owns bounded safe retries within one operation. The state machine chooses recovery after that invocation reports its outcome and owns broader workflow deadlines across invocations. Keep the workflow phase authoritative in the chart. See [Effect UI integration](/docs/concepts/effect-ui-integration) for modeling local frontend state and observing backend outcomes.

## Keep local lifecycle distinct from authority

A backend workflow can keep its internal state and event sequences private while exposing meaningful requests and outcomes. A pending phase does not establish authoritative domain acceptance. Coordinate with other features through the supported contract.

Keep pure transformations as functions within the capability and let its chart own backend lifecycle coordination. The [reservation design example](/docs/concepts/capability-design) shows how local interaction ownership relates to domain authority.
