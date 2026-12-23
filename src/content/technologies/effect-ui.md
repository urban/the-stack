---
name: Effect UI
target: Effect 4.2+
role: Model and render frontend interactions with typed state, messages, and commands.
principles:
  - id: valid-states
    reason: A schema-backed Model expresses distinct UI phases and their required data.
  - id: explicit-behavior
    reason: Pure updates map Messages to transitions and explicit Commands executed by the runtime.
  - id: early-feedback
    reason: Story, Scene, and Play tests exercise transitions, rendered interactions, and runtime composition.
resources:
  - label: Effect UI introduction
    href: https://effect.website/blog/effect-ui
    description: See how Models, Messages, updates, views, and Commands compose.
  - label: Interactive Effect UI walkthrough
    href: https://ui.effect.website/
    description: Explore working Effect UI examples and the interaction inspector.
  - label: Effect UI Query
    href: https://effect.website/docs/v4/api/effect/ui/Query
    description: Read and invalidate shared backend queries with explicit cache ownership.
  - label: Effect Atom
    href: https://effect.website/docs/v4/api/effect/reactivity/Atom
    description: Use lower-level reactive projections with an owned registry.
related:
  - effect
catalog:
  order: 10
  slugs:
    - effect-ui
  role: Effect UI manages interactions and shared reads. Its kit supplies controls.
---

Use Effect UI for frontends. Keep interaction state in a schema-backed Model. Use Query for shared reads. Commands reach backend operations through the selected client. A browser-only tool can run entirely in its Model.

Choose Effect UI Kit primitives for supported controls. Keep labels and product behavior in the feature. Use native HTML for static content and links. Use Effect Atom for independent reactive projections only when you can name the owner of their registry and lifetime.

Follow [Effect UI integration](/docs/concepts/effect-ui-integration) to handle late replies and choose tests. Pin compatible releases and verify the experimental APIs you use.
