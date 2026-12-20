---
title: Effect UI integration
description: Model interactions and verify them with Effect UI workbenches, tests, and runtime evidence.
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

Review the Model, Messages and Command schemas as the interaction specification before the update and view functions. A draft title is a string. The rename Command accepts `RenameInput`, and success carries a validated `Note`. Map `RevisionConflict` to draft recovery and a lost RPC reply to uncertainty. Show the user what can safely happen next.

A late completion for another note or revision cannot mutate the current draft. The domain operation owns validity and acceptance. A backend state machine can own longer coordination behind the same supported capability; its private states do not become competing UI authority.

## Own identity and lifetime

Decide whether an interaction belongs to a view, session, or entity. Its owner supplies the component instance and supported events. Views borrow host services: component unmount does not close the workspace database. Query caches and atom registries follow their declared provider scope. Await acknowledged cleanup before replacing exclusive resources; see [resource lifetimes](/docs/concepts/application-composition#supply-providers-and-own-their-lifetimes).

Keep blocking database and model execution in the backend. Worker-based isolation, when needed, retains explicit startup, cancellation, shutdown, and protocol ownership.

## Compose controls and inspect behavior

Use Effect UI Kit primitives for interactive controls whose keyboard, focus, and accessibility behavior they cover. The feature owns labels, styling, and product state. Native HTML remains appropriate for static content and links. Verify behavior in the composed interface.

Use local Effect UI DevTools to inspect Messages, Model transitions, and Commands. Correlate a command with the backend trace so a person and an agent can investigate the same operation. Inspect expected failures and stale completions as well as success.

Use **Story** for transition and requested-command checks, **Scene** for rendered interactions, and **Play** for composed runtime behavior with controlled services. Retain real-browser checks for focus, accessibility, hydration, and browser APIs. The [testing reference](/docs/references/technologies/vitest) describes the shared runner and tools.

## Set up a workbench

An Effect UI workbench gives an agent and reviewer a stable URL for the same component and starting conditions. The [Notes workbench](https://github.com/urban/the-stack-mono#ui-workbench) in [The Stack Mono](https://github.com/urban/the-stack-mono) runs its cases with only the frontend dev server. It uses in-memory services behind the same `NotesClient` contract that the app uses for RPC.

Install a version of `@effect/ui-devtools` compatible with the app's pinned `effect` release. Add `DevToolsVite.plugin` to Vite's `plugins` array or extend the existing plugin options. See the [Notes Vite configuration](https://github.com/urban/the-stack-mono/blob/main/apps/web/vite.config.ts). Resolve `cases` and `setup` from the Vite root. Load the app stylesheet through `setup` so the case renders with the same styles. The plugin serves the workbench during Vite development. [DevTools Vite reference](https://effect.website/docs/v4/api/ui-devtools/node/DevToolsVite)

```ts
DevToolsVite.plugin({
  port: 4775,
  dispatch: false,
  overlay: { webMcp: false },
  workbench: {
    cases: "/src/**/*.cases.ts",
    setup: "/src/style.css",
  },
});
```

`DevToolsVite` comes from `@effect/ui-devtools/node`. Put `*.cases.ts` files next to the components they exercise and export named cases with `Case.make` from `effect/ui/testing`. Use `Schema` from `effect` and `Note` from `@repo/core/contract` to decode a fixture with the same checks as stored data. For example, [the Notes workbench cases](https://github.com/urban/the-stack-mono/blob/main/apps/web/src/NotesApp.cases.ts) include this setup to start the real Notes editor with Roadmap selected. [Case API reference](https://effect.website/docs/v4/api/effect/ui/testing/Case)

```ts
const decodeNote = Schema.decodeSync(Note);
const roadmap = decodeNote({ id: "roadmap", title: "Roadmap", revision: 1 });

export const notesCases = Case.make(NotesApp, {
  editing: {
    props: {},
    messages: [Message.Selected({ note: roadmap })],
    layer: AppLayers.pipe(Layer.provide(notesFixtureLayer([roadmap]))),
  },
});
```

A case supplies props and can also supply a Layer, startup Messages, or a starting Model. Use startup Messages when the real update or Command should establish the state. Use a valid starting Model to jump straight to an inspection state since supplying it skips initialization. Keep each case's fixtures scoped to its mount so it starts fresh on reload.

From the Mono repository root, run `pnpm workbench`. If `pnpm dev` is already running, open `http://127.0.0.1:4324/__workbench/` directly. Each case has an address under `/__workbench/<ComponentName>/<case-key>`. The example above opens at `/__workbench/StackNotes/editing`.

## Choose a component matrix or fixture-backed vignette

**Use a matrix for side-by-side comparison.** The workbench renders one case at a time, so `ButtonGallery/matrix` renders multiple instances of the shared Notes Button in one case. It compares primary, secondary, tertiary, accent, and outline variants across label, icon-only, and icon-and-label layouts, with disabled and busy examples. Use real pointer and keyboard input for hover, press, and focus. Include layouts where differences matter, such as the Notes toolbar and its narrow, long-label example. When consolidating variants, make the change in the shared control and review the affected rows together.

**Use a fixture-backed vignette when the order of events matters.** Mount the feature at the smallest boundary that owns the behavior and provide a scoped Layer for its services. In `StackNotes/rename-conflict`, the editor starts with a stale revision and a prefilled draft. The real rename Command receives a conflict from the fixture when you save. Review whether the draft survives and whether saving again succeeds against the current revision.

For loading and motion, let the reviewer decide when an outcome arrives. The `NoteDrawer` vignette uses Effect UI Kit's Dialog and a fixture that holds the note response until **Release response** is pressed. Open `NoteDrawer/loading` to inspect the pending state, `NoteDrawer/open-and-load` to watch content enter, or `NoteDrawer/close-while-loading` to deliver a late response after closing. `NoteDrawer/error-and-retry` starts with a failed request that recovers on retry.

## Hand off and verify workbench changes

Give the agent the **case URL, actions, expected result, and evidence to return**. For a visual change, include the variants, viewport, and interaction state to compare. For a sequence, include when to release the response or change selection. Reproduce the case before editing, then reload and repeat the same steps after the change.

> Open `http://127.0.0.1:4324/__workbench/NoteDrawer/close-while-loading`. Select **Roadmap**, press Escape while the note is loading, and wait for the panel to slide out. Focus should return to **Roadmap**. Choose **Release response** and verify the drawer stays closed. Return a short Chromium recording and the regression test result.

Match the evidence to the claim. Capture the affected matrix rows at the same viewport for a visual comparison. Use DevTools to inspect the Messages, Model changes, and Command outcomes behind a transition. Reuse the named case in `HtmlPlay.fromCase` to verify composed behavior, as `apps/web/src/NotesApp.test.ts` does for the rename conflict and retry. Use a real browser for motion, keyboard focus, and other browser guarantees. The regression in `tests/workbench.browser.test.ts` mounts the drawer case with `BrowserCase.mount` and asserts Escape dismissal, focus return, and the late result. Keep the Notes app's real RPC and SQLite checks for persistence and provider behavior. [BrowserCase API reference](https://effect.website/docs/v4/api/effect/ui/html/testing/BrowserCase) · [Checks and feedback](/docs/concepts/automated-checks)
