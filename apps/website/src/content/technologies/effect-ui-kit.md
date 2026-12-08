---
name: Effect UI Kit
role: Compose accessible, headless controls in Effect UI applications.
principles:
  - id: functional-composition
    reason: Combine headless controls with application-specific presentation and feature state.
  - id: earned-complexity
    reason: Use supported interaction behavior when it covers focus, keyboard, and accessibility requirements.
resources:
  - label: Effect UI library and kit
    href: https://effect.website/blog/effect-ui
    description: See the headless UI kit and an example using its Button primitive.
related:
  - effect-ui
  - playwright
---

Effect UI Kit is available at `effect/ui/kit` in the `effect` package. Use its headless primitives for controls such as dialogs, menus, tabs, and comboboxes. The kit provides interaction behavior and accessibility primitives. The application supplies presentation, labels, and feature state.

## When to use it

**Start here.** Use native HTML where links and static elements already express the required behavior. Reach for a kit primitive when it covers the interaction and semantics.

**Adoption trigger.** Prefer the kit’s suitable primitives for shared controls in an Effect UI frontend, keeping composition and styling at the feature boundary.

**Cost to own.** Verify focus and keyboard behavior in the finished interface, including how labels and state are communicated. Check installed APIs against the selected Effect release.
