---
name: Effect Atom
role: Expose reactive values and projections with explicit registry ownership.
principles:
  - id: explicit-behavior
    reason: Give reactive identity, registry lifetime, and subscriptions deliberate owners.
  - id: deep-modules
    reason: Keep feature projections and intents behind a small interface consumed by views.
  - id: earned-complexity
    reason: Use reactive atoms where independent consumers need a shared projection.
resources:
  - label: Effect Atom API
    href: https://effect.website/docs/v4/api/effect/reactivity/Atom
    description: Read atom constructors, runtime dependencies, derived values, and retention behavior for the selected Effect release.
related:
  - effect
  - effect-ui
---

Effect Atom supplies reactive values and projections backed by an atom registry. Effect UI owns frontend interaction state. Use its component Model for local state and its query facilities for frontend reads and caching. Effect Atom remains a reactive building block when a separate consumer needs a stable shared value.

## When to use it

**Start here.** Keep shared reactive reads beside the capability that owns them. Separate retention from data freshness.

**Adoption trigger.** Choose Effect Atom when a shared reactive projection requires independent consumers and a registry has a clear owner.

**Cost to own.** Define identity, registry lifetime, invalidation, and resource cleanup. Pin compatible releases and check the selected version’s module stability and behavior.

## React and workflow integration

Existing React and actor integrations can migrate toward [Effect UI’s component model](/docs/concepts/react-integration). Keep backend workflow state and domain acceptance behind their supported service contract.
