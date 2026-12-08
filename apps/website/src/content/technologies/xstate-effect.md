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
  - label: Atoms and React
    href: https://stately.ai/docs/xstate/v6/effect/atoms-and-react
    description: Check the Effect host, actor atoms, readiness, errors, and React bindings for the selected release.
related:
  - xstate
  - effect
  - effect-atom
  - effect-vitest
---

The bridge hosts XState actors inside Effect scopes, with Effect services, clocks, streams, and tracing. Use setupEffect and named createEffectLogic tasks to describe work, then createEffectActor inside the owner's Effect scope to own its lifetime. XState owns workflow decisions; Effect owns execution, including bounded safe retries and operation deadlines. Assign each policy one owner at its declared scope.

<p class="note">Experimental: verify the selected bridge release's XState and Effect peers, release channel, and optional lint peers together. Effect-backed logic requires the Effect host. Leaving an invoking state requests interruption; it does not establish completed cleanup or undo an accepted external action.</p>

## When to use it

**Start here.** Keep the chart’s coordination and Effect’s execution responsibilities distinct at an explicit actor boundary. A sequential Effect operation needs no statechart or bridge.

**Adoption trigger.** Add the bridge when both tools are justified and repeated actor-to-Effect wiring obscures service, scope, or cancellation ownership.

**Cost to own.** Prove lifecycle behavior and compatible releases in a small integration before adopting this experimental dependency.

At the supported boundary, distinguish a request to interrupt work from acknowledged cleanup, and a cancelled interaction from an accepted external write. Test late results against their target and revision, and prove cleanup before replacing an exclusive resource. The bridge is a mechanism for an owned lifecycle; it does not establish the application’s domain guarantees on its own. See [application composition](/docs/concepts/application-composition).

## Client integration

Use `createActorAtoms` from `@xstate/effect/atom` with a stable Effect atom runtime and feature identity. Keep one owning integration. Ordinary actor-starting hooks from `@xstate/react` use XState's host; they do not supply the Effect host.

Check the selected release's declarations, source, and tests before relying on these details. These notes were evaluated against `@xstate/effect@1.0.0-beta.2`, XState `6.0.0-beta.3`, and Effect `4.0.6` on November 17, 2026; this is not a current compatibility matrix.

- Retain selector atoms deliberately; the evaluated `select()` creates a new descriptor on each call.
- Mount the actor at its committed owner when it must outlive child subscriptions. Use `useAtomMount` where supported; add a registry provider for an actual sharing or isolation need.
- Gate sends on readiness. The evaluated bridge reports `NotReadyError` before startup rather than automatically queueing early input.
- Choose error projections deliberately: `snapshot`/`select` can contain an errored snapshot inside a successful outer result; `result` maps actor failure for error handling.
- Distinguish transition acknowledgment from task completion or durable commit. Await required release before exclusive replacement; an invocation exit alone is not a cleanup barrier.

Follow [React integration](/docs/concepts/react-integration) for the responsibility pattern. Use the [upstream integration guide](https://stately.ai/docs/xstate/v6/effect/atoms-and-react) and the installed release to resolve API details. Unstable reactive modules are permitted with compatible pinned versions and verified behavior.

## Observe decisions and work

Actor observations explain state changes and event handling; Effect spans explain the work executed. Correlate both with operation and actor identity so people and agents can follow the same behavior. Verify [retrieval from a running feature](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability); selecting the bridge alone does not configure collection or access.
