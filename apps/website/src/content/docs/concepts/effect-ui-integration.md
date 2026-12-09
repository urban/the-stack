---
title: Effect UI integration
description: Own interaction state, reactive reads, commands, and feedback with Effect UI.
section: Concepts
order: 3
---

Use Effect UI for frontend features and Effect UI Kit for supported headless controls. Keep local interaction state in a schema-backed Model, express events as Messages, and execute service calls as Commands. The [notes application](/docs/concepts/local-first-application) supplies one shared backend capability to web and CLI.

## Give state and reads distinct roles

| Mechanism   | Owns                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| Model       | Drafts, selected target, interaction phase, and pending presentation.    |
| Messages    | User intents and operation outcomes, including target/revision identity. |
| Pure update | Next Model and requested Commands.                                       |
| Pure view   | Rendering and event bindings from the Model.                             |
| Commands    | Effect operations that report outcomes as Messages.                      |
| Query       | Shared backend reads, caching, refresh, and invalidation.                |

Use internal Effect RPC to reach the local server from Commands and queries. Keep domain validation and authoritative acceptance in core. Derive control eligibility from the Model and apply the same guard in update; the operation still validates the request.

Effect Atom is available for independently shared reactive projections. Give its registry and retention a clear owner. Within ordinary frontend features, use Model and Query as the supported state/read path rather than building a second controller around atoms.

## Model meaningful transitions

A note editor illustrates the interaction:

| Phase                 | Message                         | Next phase and work                                                 |
| --------------------- | ------------------------------- | ------------------------------------------------------------------- |
| Editing a valid draft | Submit                          | Saving; request rename with note identity and expected revision.    |
| Saving                | Accepted for the current target | Saved; show accepted note and revision, refresh affected queries.   |
| Saving                | Revision conflict               | Editing/conflict; preserve the draft and offer authoritative state. |
| Saving                | Outcome uncertain               | Reconciling; inspect acceptance before another write.               |

A late completion for another note or revision cannot mutate the current draft. The domain operation owns validity and acceptance. A backend state machine can own longer coordination behind the same supported capability; its private states do not become competing UI authority.

## Own identity and lifetime

Decide whether an interaction belongs to a view, session, or entity. Its owner supplies the component instance and supported events. Views borrow host services: component unmount does not close the workspace database. Query caches and atom registries follow their declared provider scope. Await acknowledged cleanup before replacing exclusive resources; see [resource lifetimes](/docs/concepts/application-composition#supply-providers-and-own-their-lifetimes).

Keep blocking database and model execution in the backend. Worker-based isolation, when needed, retains explicit startup, cancellation, shutdown, and protocol ownership.

## Compose controls and inspect behavior

Use Effect UI Kit primitives for interactive controls whose keyboard, focus, and accessibility behavior they cover. The feature owns labels, styling, and product state. Native HTML remains appropriate for static content and links. Verify behavior in the composed interface.

Use local Effect UI DevTools to inspect Messages, Model transitions, and Commands. Correlate a command with the backend trace so a person and an agent can investigate the same operation. Inspect expected failures and stale completions as well as success.

Use **Story** for transition and requested-command checks, **Scene** for rendered interactions, and **Play** for composed runtime behavior with controlled services. Retain real-browser checks for focus, accessibility, hydration, and browser APIs. The [testing reference](/docs/references/technologies/vitest) describes the shared runner and tools.
