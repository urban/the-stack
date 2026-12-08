---
title: Effect UI integration
description: Model frontend behavior with Effect UI and compose accessible controls with Effect UI Kit.
section: Concepts
order: 5
---

Use [Effect UI](/docs/references/technologies/effect-ui) for frontend features in The Stack. Build interactive controls with [Effect UI Kit](/docs/references/technologies/effect-ui-kit) where it provides the right behavior. Plain HTML works for static content and links. Existing React or client-side XState features can migrate one complete interaction at a time, preserving their supported behavior at each step.

## Choose stable feature identity

Decide whether the interaction belongs to a view, a session, or a particular entity. Give that owner the component instance, its typed props, and its supported events. Carry a target and revision through asynchronous messages where a late result could affect another entity or a newer draft.

## Own the lifetime

Assemble concrete services with Effect Layers at the host. Keep a session-scoped resource with its session owner. When a component unmounts or an operation is interrupted, distinguish requesting interruption from acknowledged cleanup. Await release before replacing an exclusive resource.

## Subscribe where values are rendered

Keep drafts and presentation state in the component that owns the interaction. Pass supported data to children and receive their events through explicit boundaries. Use Effect UI queries for shared reads and caching when needed. Derive control eligibility from the Model and give the update logic the same guard. The domain operation still validates the request.

## Send intents and observe outcomes

Describe valid UI phases in a schema-backed **Model** and represent intents and operation results as typed **Messages**. Pure **update** chooses the next Model and any **Commands**. Pure **view** renders the Model and binds events to Messages. The Effect UI runtime runs Commands with the supplied services and returns their results as Messages.

For a reservation editor, an explicit transition model could be:

| Phase                 | Message                                 | Next phase and command                                        |
| --------------------- | --------------------------------------- | ------------------------------------------------------------- |
| Editing a valid draft | `SubmitRequested`                       | Saving. Run the save Command with the draft and its revision. |
| Saving                | `SaveAccepted` for the active revision  | Saved. Show the accepted reservation.                         |
| Saving                | `SaveRejected` for the active revision  | Editing. Keep the draft and show the rejection.               |
| Saving                | `SaveUncertain` for the active revision | Reconciling. Read the authoritative outcome before retrying.  |

The service contract distinguishes accepted, rejected, and uncertain outcomes. A completion for an earlier revision has no authority over the current interaction.

## Keep different state distinct

Effect UI owns local interaction state. The domain operation owns canonical validation and acceptance. An optional server-side XState workflow may own approval or recovery across operations. The frontend consumes that workflow through its supported requests and outcomes and holds only the state needed to render and interact with it.

## Render lifecycle states deliberately

Represent editing, saving, failure, and reconciliation explicitly when these distinctions change what the user can do. Account for empty results, stale data, and in-flight refreshes when using queries. Effect UI Kit supplies headless controls with interaction and accessibility behavior. The application owns labels, styling, and product-specific state.

## Verify the integration

- Use [Story](https://effect.website/docs/v4/api/effect/ui/testing/Story) to exercise update with Messages and check Model transitions and requested Commands, including stale completions.
- Use [Scene](https://effect.website/docs/v4/api/effect/ui/testing/Scene) to drive the rendered view and check interactions and visible results through locators.
- Use [Play](https://effect.website/docs/v4/api/effect/ui/testing/Play) to exercise composed components and Commands under the runtime with controlled services.
- Keep real-browser checks for browser guarantees such as focus, user activation, accessibility, and hydration when used. Use local Effect UI DevTools to inspect Messages, Model changes, and Commands while diagnosing behavior.
