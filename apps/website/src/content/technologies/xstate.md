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
    reason: Model retry budgets, expiry, and overload outcomes alongside success.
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

Statecharts describe states, events, guards, and transitions. Use them when sequencing, timing, or coordination warrants a model; a function or reducer may suffice for simpler logic. Review success, failure, retry, and cancellation together. Give workflow state and policy clear owners. Visible transitions help people and coding agents make future changes easier to review and test.

<p class="note">XState 6 describes an API generation, not a version ceiling or proof of a stable release. Resolve the latest stable release for standalone adoption. The experimental Effect bridge currently targets v6 beta; when that prerelease combination is approved, resolve its newest compatible published release and verify the selected bridge’s peers. Approval is specific to the target project.</p>

## When to use it

**Start here.** Use a function for sequential work or a reducer for local transitions that remain easy to enumerate and test.

**Adoption trigger.** Add XState when event ordering, approvals, waits, parallel states, or cancellation make valid transitions and recovery difficult to track.

**Cost to own.** Own the event model and transition tests; a statechart does not provide persistence automatically.

## Keep local lifecycle distinct from authority

A complete interaction can keep its actor and event sequences private while exposing meaningful inputs, actions, projections, and outcomes. Its draft or pending state does not establish authoritative domain acceptance. Coordinate with other features through supported outcomes and host wiring rather than importing their private controllers.

Keep plain functions and reducers where they suffice. Use a state machine when the lifecycle needs one; reusable interactions do not all require machines. The [reservation design example](/docs/concepts/capability-design/) shows how local interaction ownership relates to domain authority.
