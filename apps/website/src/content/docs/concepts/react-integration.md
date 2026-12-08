---
title: React integration
description: Connect workflow ownership, Effect execution, and reactive projections to React views.
section: Concepts
order: 4
---

For React features using XState and Effect, keep one direction of control: React sends a semantic intent, the chart coordinates work, and Effect Atom projects the resulting state. Follow the [ownership model](/docs/concepts/application-composition#give-each-responsibility-one-model); an ordinary read or simple operation can use Effect-backed atoms without a machine.

## Choose stable feature identity

Decide whether the feature belongs to a view, a session, or a shared entity. Create its actor/atom bundle once for that identity, outside render or retained by a deliberate owner. Pass the supported intents and projections through props or Context. Use events for live changes; replace the owner when its identity changes.

## Own the lifetime

Keep runtime dependencies stable. Give the actor a committed owner above children that may suspend. Session work needs a session owner so navigation does not accidentally stop it. The registry owns live atom values and resources; add a provider for an actual sharing or isolation need. Keep server-request registries isolated. Retention does not establish freshness or completed cleanup.

## Subscribe where values are rendered

Define stable projections beside the feature, such as phase, eligibility, draft, and error. Subscribe in the smallest component that needs each value. A control that only sends commands needs no snapshot subscription. Derive eligibility from the chart's actual event acceptance, including its payload; authoritative domain validation still belongs to the mutation.

## Send intents and observe outcomes

Send `Submit`, `Retry`, or `Cancel`. Let invoked tasks report typed success or failure; React must not execute a business request and then simulate its lifecycle with event chains. Gate controls on actor readiness or define a bounded admission protocol.

Conceptual flow, not executable API code:

```text
React sends Submit
  -> XState enters submitting
  -> Effect executes save with bounded safe retries
  -> typed outcome drives the next chart transition
  -> atom projections update the relevant React views
```

## Keep different state distinct

The chart owns workflow phase. Domain storage owns authoritative data; atoms expose projections or caches. AsyncResult represents asynchronous read lifecycle. React owns local presentation choices and drafts that do not independently control the workflow. Avoid copying chart state into writable flags or component state.

## Render lifecycle states deliberately

Handle startup, inactive state, successful empty data, retained stale data, refreshing, and failure. Distinguish a handled domain rejection from an actor/runtime failure. Choose explicit loading/error rendering or a deliberate Suspense boundary with error handling. Keep version-sensitive host and hook details in the [bridge reference](/docs/references/technologies/xstate-effect#client-integration).

Event acceptance is not operation completion. Cancellation is not completed cleanup; wait for acknowledged release before exclusive replacement. Reconcile uncertain writes against authoritative facts before repetition.

## Verify the integration

Test the actual actor/atom graph through the supported feature interface with isolated registries and controlled services:

- Readiness and command admission, including input before startup completes.
- Success, relevant failure/recovery, and deliberate error rendering.
- Stable identity and unaffected projection consumers.
- Lifetime across navigation/unmount and completed cleanup; include Strict Mode, Suspense, and SSR hydration when used.

Use real-browser evidence for focus, user activation, and browser persistence claims. Consult [Effect Atom](/docs/references/technologies/effect-atom) for upstream references.
