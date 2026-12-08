---
name: XState
target: XState 6
role: Own the orchestration of when things happen.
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
  - label: State machines and statecharts
    href: https://stately.ai/docs/state-machines-and-statecharts
    description: Start with the modeling concepts and visual examples.
  - label: XState documentation
    href: https://stately.ai/docs/xstate
    description: Learn actors, events, and transitions; check the documented major version.
  - label: XState release notes and channels
    href: https://github.com/statelyai/xstate/releases
    description: Distinguish stable XState from the prerelease generation required by the Effect bridge.
related:
  - effect
  - xstate-effect
catalog:
  order: 3
  slugs:
    - xstate
    - xstate-effect
  role: Statecharts describe events and transitions; the experimental bridge runs work with Effect.
---

Statecharts describe states, events, guards, and transitions. Use XState for coordinated lifecycles with events, waits, approvals, parallel states, and recovery. Keep deterministic transformations as functions and sequential execution in Effect. Review success, failure, retry, and cancellation together. Give workflow state and policy clear owners. Visible transitions help people and coding agents make future changes easier to review and test.

<p class="note">XState 6 describes an API generation, not a version ceiling or proof of a stable release. Resolve the latest stable release for standalone adoption. The experimental Effect bridge currently targets v6 beta; when that prerelease combination is approved, resolve its newest compatible published release and verify the selected bridge’s peers. Approval is specific to the target project.</p>

## When to use it

**Start here.** Keep sequential operational work in Effect. Introduce an XState statechart when the workflow coordinates events over a lifecycle; keep its actors private behind a supported interaction or workflow contract.

**Adoption trigger.** Use it for event-driven coordination involving waits, approvals, parallel states, or recovery transitions. Assign workflow decisions to the chart and execution details to Effect.

**Cost to own.** Own the event model and transition tests; a statechart does not provide persistence automatically.

## Model meaningful hierarchy

Workflow machines use parent states to share lifecycle behavior, policy, or invariants. Keep phase-specific exceptions in children and guards synchronous and free of I/O. Simple operations need no chart, and each asynchronous step does not need a state.

Effect owns bounded safe retries within one operation. XState chooses recovery after that invocation reports its outcome and owns broader workflow deadlines across invocations. Keep workflow phase authoritative in the chart rather than copying it into atom flags or React state. See [React integration](/docs/concepts/react-integration) for rendering through projections and semantic intents.

## Keep local lifecycle distinct from authority

A complete interaction can keep its actor and event sequences private while exposing meaningful inputs, actions, projections, and outcomes. Its draft or pending state does not establish authoritative domain acceptance. Coordinate with other features through supported outcomes and host wiring rather than importing their private controllers.

Keep pure transformations as functions within the interaction; let its chart own lifecycle coordination. The [reservation design example](/docs/concepts/capability-design) shows how local interaction ownership relates to domain authority.
