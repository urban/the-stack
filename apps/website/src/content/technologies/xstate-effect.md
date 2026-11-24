---
name: "@xstate/effect"
role: Connect statechart orchestration to Effect execution.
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
  - effect-vitest
---

The bridge hosts XState actors inside Effect scopes, with Effect services, clocks, streams, and tracing. Use setupEffect and createEffectLogic to describe work, then createEffectActor inside Effect.scoped to own its lifetime. Keep transition decisions in the statechart and execution details in Effect. Assign each retry, timer, and cancellation policy one owner across the integration.

<p class="note">Experimental: currently targets XState v6 beta and stable Effect 4. Resolve the newest published appropriate bridge release when prerelease adoption is approved; the npm latest tag may point to an older alpha. Verify exact required peers and optional lint peers together. Start Effect-backed logic with createEffectActor inside an Effect scope; XState createActor has no Effect host. Leaving an invoking state interrupts its work, but does not undo an external action already accepted by another system.</p>

## When to use it

**Start here.** Keep the chart’s coordination and Effect’s execution responsibilities distinct at an explicit actor boundary. A sequential Effect operation needs no statechart or bridge.

**Adoption trigger.** Add the bridge when both tools are justified and repeated actor-to-Effect wiring obscures service, scope, or cancellation ownership.

**Cost to own.** Prove lifecycle behavior and compatible releases in a small integration before adopting this experimental dependency.

At the supported boundary, distinguish a request to interrupt work from acknowledged cleanup, and a cancelled interaction from an accepted external write. Test late results against their target and revision, and prove cleanup before replacing an exclusive resource. The bridge is a mechanism for an owned lifecycle; it does not establish the application’s domain guarantees on its own. See [application composition](/docs/concepts/application-composition).

## Observe decisions and work

Actor observations explain state changes and event handling; Effect spans explain the work executed. Correlate both with operation and actor identity so people and agents can follow the same behavior. Verify [retrieval from a running feature](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability); selecting the bridge alone does not configure collection or access.
