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
related:
  - effect
  - effect-ui-kit
  - effect-vitest
catalog:
  order: 10
  slugs:
    - effect-ui
    - effect-ui-kit
  role: Effect UI owns frontend state and rendering. Effect UI Kit supplies headless controls.
---

Effect UI is The Stack’s frontend framework. It ships in the `effect` package from Effect 4.2. Import component and command APIs from `effect/ui`, the web renderer from `effect/ui/html`, and component test tools from `effect/ui/testing`. Match the selected release’s documentation and declarations because these modules are experimental.

## When to use it

**Start here.** Give each feature a typed Model and Messages. Keep `init`, `update`, and `view` pure. Put service calls in Commands executed by the runtime and map their outcomes back to Messages.

**Adoption trigger.** Use Effect UI for new Stack frontend work. In existing applications, move a complete interaction and its tests at a time, preserving the supported feature and its service contract.

**Cost to own.** Test component and runtime behavior and verify browser-specific guarantees separately. Resolve compatible versions of Effect-aware tooling. Pin the selected release and verify the behavior used.

The [integration guide](/docs/concepts/effect-ui-integration) shows how to model a reservation editor and select Story, Scene, and Play tests. Prefer [state machines](/docs/references/technologies/state-machines) for coordinated backend workflows, with Effect executing their operations.
