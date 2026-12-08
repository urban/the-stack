---
name: Effect Atom
role: Expose stable reactive values, read caches, and workflow projections.
principles:
  - id: explicit-behavior
    reason: Give reactive identity, registry lifetime, and subscriptions deliberate owners.
  - id: deep-modules
    reason: Keep feature projections and intents behind a small interface consumed by views.
  - id: earned-complexity
    reason: Use reactive atoms for a concrete subscription or cache need without adding another workflow controller.
resources:
  - label: Effect Atom API
    href: https://effect.website/docs/v4/api/effect/reactivity/Atom
    description: Read atom constructors, runtime dependencies, derived values, and retention behavior for the selected Effect release.
  - label: XState Effect atoms and React
    href: https://stately.ai/docs/xstate/v6/effect/atoms-and-react
    description: Check actor bindings, readiness, registry ownership, error projections, and compatible React bindings.
related:
  - effect
  - xstate-effect
---

Effect Atom supplies reactive values and projections backed by an atom registry. Use it for independent reads and caches, or to expose an existing workflow to React. Keep atom descriptors stable for their intended identity; the registry owns their live state and resources. Separate retention from data freshness.

## When to use it

**Start here.** Keep local presentation choices in React. Put shared reactive reads and workflow projections beside the feature that owns them.

**Adoption trigger.** Use Effect Atom when an Effect application needs shared reactive data, read caching, or narrow subscriptions to actor state. A simple query needs no chart.

**Cost to own.** Define identity, registry lifetime, invalidation, and asynchronous rendering. Do not duplicate chart phases or let atom mutations and invoked tasks independently execute the same write.

## React and workflow integration

React renders projections and sends semantic intents. XState owns coordinated lifecycle decisions; Effect owns operation execution, including bounded safe retries. See [React integration](/docs/concepts/react-integration) for the feature pattern and [the bridge reference](/docs/references/technologies/xstate-effect#client-integration) for host and API caveats.

Effect's reactive modules and their bindings can have an unstable API surface. Unstable modules are permitted; pin compatible releases and verify the behavior used. Check the selected version's module paths and matching React bindings rather than copying imports from another API generation.
