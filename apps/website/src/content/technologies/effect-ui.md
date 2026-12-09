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
  role: Effect UI owns interaction and reactive reads; its kit supplies headless controls.
---

**Required for frontend work:** Effect UI's schema-backed Model, typed Messages, pure update/view, and runtime-executed Commands. Use Query for shared backend reads and internal Effect RPC for application communication. Keep domain acceptance in core.

Effect UI Kit supplies headless controls inside the `effect` package. Use its suitable interaction primitives with application-owned labels, styling, and feature state. Native HTML covers static content and links. Effect Atom remains a lower-level reactive building block with explicit registry ownership; it does not replace the ordinary Model/Query path.

Use Story, Scene, and Play for transitions, rendered interaction, and runtime composition. Inspect Messages, Models, and Commands through local DevTools. Preserve real-browser evidence for browser guarantees. The [integration guide](/docs/concepts/effect-ui-integration) owns these roles. Effect UI modules are experimental; pin compatible releases and verify the behavior used.
