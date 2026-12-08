---
name: "@xstate/effect"
role: Connect optional backend statechart orchestration to Effect execution.
principles:
  - id: explicit-behavior
    reason: Connects when work happens to how it executes with explicit lifetime ownership.
  - id: valid-states
    reason: Work outcomes feed modeled transitions for success, failure, and recovery.
  - id: earned-complexity
    reason: Adopt when demonstrated modeling value outweighs integration and maintenance costs.
resources:
  - label: Bridge setup and API guide
    href: https://github.com/statelyai/xstate/tree/next/packages/xstate-effect
    description: Read scoped actors, services, approval, expiry, cancellation, and retry examples for the selected release.
  - label: Testing and errors
    href: https://github.com/statelyai/xstate/blob/next/packages/xstate-effect/docs/testing-and-errors.md
    description: Explore clocks, task failures, and supervision.
  - label: Published bridge releases
    href: https://github.com/statelyai/xstate/releases?q=%40xstate%2Feffect
    description: Check release channels and version-specific changes rather than relying on the latest tag.
  - label: Schemas, actions, and optional linting
    href: https://github.com/statelyai/xstate/blob/next/packages/xstate-effect/docs/schemas-and-actions.md
    description: Register Effect actions and spawned logic; runtime validation and lint tooling are separate opt-ins.
related:
  - xstate
  - effect
  - effect-ui
  - effect-vitest
---

The bridge hosts XState actors inside Effect scopes, with Effect services, clocks, streams, and tracing. Use setupEffect and named createEffectLogic tasks to describe work, then createEffectActor inside the owner's Effect scope to own its lifetime. XState owns workflow decisions; Effect owns execution, including bounded safe retries and operation deadlines. Assign each policy one owner at its declared scope.

<p class="note">Experimental: verify the selected bridge release's XState and Effect peers, release channel, and optional lint peers together. Effect-backed logic requires the Effect host. Leaving an invoking state requests interruption; it does not establish completed cleanup or undo an accepted external action.</p>

## When to use it

**Start here.** Keep the chart’s coordination and Effect’s execution responsibilities distinct at an explicit actor boundary. A sequential Effect operation needs no statechart or bridge.

**Adoption trigger.** Consider the bridge when both tools are justified for a backend workflow and repeated actor-to-Effect wiring obscures service, scope, or cancellation ownership.

**Cost to own.** Prove lifecycle behavior and compatible releases in a small integration before adopting this experimental dependency.

At the supported boundary, distinguish a request to interrupt work from acknowledged cleanup, and a cancelled interaction from an accepted external write. Test late results against their target and revision, and prove cleanup before replacing an exclusive resource. The bridge is a mechanism for an owned lifecycle; it does not establish the application’s domain guarantees on its own. See [application composition](/docs/concepts/application-composition).

## Client integration

Expose backend workflow requests and outcomes through the application’s supported protocol. The frontend uses [Effect UI](/docs/concepts/react-integration) to present outcomes and issue new requests. The server owns the actor, its scope, and the authoritative workflow phase.

## Observe decisions and work

Actor observations explain state changes and event handling; Effect spans explain the work executed. Correlate both with operation and actor identity so people and agents can follow the same behavior. Verify [retrieval from a running feature](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability); selecting the bridge alone does not configure collection or access.
