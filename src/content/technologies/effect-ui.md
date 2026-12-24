---
name: Effect UI
target: Effect 4.2+
role: Model and render frontend interactions with typed state, messages, and commands.
resources:
  - label: Effect UI introduction
    href: https://effect.website/blog/effect-ui
  - label: Interactive Effect UI walkthrough
    href: https://ui.effect.website/
  - label: Effect UI Query
    href: https://effect.website/docs/v4/api/effect/ui/Query
  - label: Effect Atom
    href: https://effect.website/docs/v4/api/effect/reactivity/Atom
catalog:
  order: 10
  slugs:
    - effect-ui
  role: Effect UI manages interactions and shared reads. Its kit supplies controls.
---

Use Effect UI and Effect UI Kit for frontend work. Native HTML suffices for static content and links. A browser calculator can keep all its state in the Model. Add Query when views share cached reads. Use Effect Atom for independent reactive projections only when the registry has a clear owner and lifetime.

Use [Effect UI DevTools](/docs/concepts/effect-ui-integration#inspect-an-interaction) to verify behavior changes in development. Check [late replies and cleanup](/docs/concepts/effect-ui-integration) when Commands can outlive the view. Pin compatible releases and verify the experimental APIs you use.
