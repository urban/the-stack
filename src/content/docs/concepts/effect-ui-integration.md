---
title: Effect UI integration
description: Protect work in progress when a reply is late, missing or unexpected.
section: Concepts
order: 3
---

A person starts playback, switches documents and then receives the first audio stream. Should it play? Only if it still belongs to the active document and playback request. Release the old stream and leave the new view alone.

## Give state and reads distinct roles

In Effect UI, the **Model** holds the state of the interaction. **Messages** describe actions and outcomes. A pure update chooses the next Model and any **Commands** to run. A pure view renders the Model. Commands run Effects and report outcomes as Messages.

Use **Query** for cached reads shared by views. Keep the user's draft separate from those reads. A refresh can update a displayed record without overwriting an unfinished edit.

## Model meaningful transitions

Declare Model, Messages, Commands, Query and the client contract separately from update, view, handlers and transport. The client describes what can come back. A handler decides how to call it.

| When this happens                     | What the interaction should do                                                                                                                       |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Submit                                | Check eligibility in update. Capture the target, base version if relevant, submitted values and a fresh attempt ID.                                  |
| A late reply arrives                  | Match the phase, attempt and target. Ignore replies for an earlier attempt even at the same version.                                                 |
| The operation succeeds                | Check what the response guarantees. Clear only the acknowledged draft. Preserve any newer typing.                                                    |
| Another writer wins                   | Retain the draft and its base. Show the current state for comparison.                                                                                |
| The reply is missing or contradictory | Mark the outcome uncertain. Prevent unsafe repeats until [reconciliation](/docs/concepts/local-and-distributed#separate-a-local-save-from-delivery). |

A receipt can prove an edit succeeded at version 2 while the current record is already at version 3. Keep the newer record. A page's attempt ID alone cannot make a server write safe to repeat.

## Own identity and lifetime

Give each interaction a lifetime. A panel can own focus. A session can own playback that continues across panels. A host owns shared clients and their [cleanup](/docs/concepts/application-composition#supply-providers-and-own-their-lifetimes). Release an exclusive resource before replacing it.

::Anchor{id="compose-controls-and-inspect-behavior"}

Use Effect UI Kit controls for supported keyboard, focus and accessibility behavior. Check them with the actual labels, layout and input devices.

## Set up a workbench

Use [Effect UI DevTools](https://effect.website/docs/v4/api/ui-devtools/node/DevToolsVite) with Vite. Define a [case](https://effect.website/docs/v4/api/effect/ui/testing/Case) beside the component. Mount the real interaction with a controlled client. Use synthetic data and keep fixtures away from live transports.

::Anchor{id="choose-a-component-matrix-or-fixture-backed-vignette"}

Show variants side by side for visual comparisons. For timing problems, let the reviewer release a delayed reply. Share the case URL, actions and expected outcome.

## Hand off and verify workbench changes

Use Story for transitions, Scene for rendered behavior and Play for the running component and Commands. Check focus, keyboard and media in a real browser. Test persistence against the real provider.

In [The Stack Mono](https://github.com/urban/the-stack-mono), run `pnpm workbench` and open `StackNotes/rename-conflict`. Save the stale edit. Both the draft and the newer revision should remain available for review. Compare the [fixture](https://github.com/urban/the-stack-mono/blob/main/apps/web/src/NotesApp.cases.ts) with the [real browser check](/docs/concepts/local-first-application#review-a-lost-reply).
