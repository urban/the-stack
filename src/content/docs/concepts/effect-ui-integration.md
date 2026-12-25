---
title: Effect UI integration
description: Protect work in progress when a reply is late, missing or unexpected.
section: Concepts
order: 3
---

A reader starts narration, switches documents and then receives the audio. Should it play?

- **Read the active document.** The document owns playback. Cancel on navigation and release a late stream.
- **Keep listening while browsing.** The window or session owns playback. Keep the stream until the listener stops it or starts another.

In both cases, match the reply to the current playback attempt. Test a delayed stream after Stop.

## Give state and reads distinct roles

In Effect UI, the **Model** holds the state of the interaction. **Messages** describe actions and outcomes. A pure update chooses the next Model and any **Commands** to run. A pure view renders the Model. Commands run Effects and report outcomes as Messages.

Use **Query** for cached reads shared by views. Keep the user's draft separate from those reads. A refresh can update a displayed record without overwriting an unfinished edit.

## Model meaningful transitions

Declare the interaction and client contract separately from update, view, handlers and transport. For an editor with concurrent writes, model the transitions that protect the draft.

| When this happens                     | What the interaction should do                                                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Submit                                | Check eligibility in update. Capture the target, base version if relevant, submitted values and a fresh attempt ID.                |
| A late reply arrives                  | Match the phase, attempt and target. Ignore replies for an earlier attempt even at the same version.                               |
| The operation succeeds                | Check what the response guarantees. Clear only the acknowledged draft. Preserve any newer typing.                                  |
| Another writer wins                   | Retain the draft and its base. Show the current state for comparison.                                                              |
| The reply is missing or contradictory | Mark the outcome uncertain. Check [replay safety](/docs/concepts/execution-policies#separate-retry-from-fallback) before retrying. |

A receipt can prove an edit succeeded at version 2 while the current record is already at version 3. Keep the newer record. A page's attempt ID alone cannot make a server write safe to repeat.

## Own identity and lifetime

The host owns shared clients and [cleanup](/docs/concepts/application-composition#supply-providers-and-own-their-lifetimes). Release an exclusive resource before replacing it.

::Anchor{id="compose-controls-and-inspect-behavior"}

Use Effect UI Kit controls for supported keyboard, focus and accessibility behavior. Check them with the actual labels, layout and input devices.

## Inspect an interaction

For every Effect UI behavior change, reproduce the interaction in [Effect UI DevTools](https://effect.website/docs/v4/api/ui-devtools/node/DevToolsVite). Enable the inspector only in development. Use disposable data and keep agent dispatch disabled.

Give the agent a route or case URL, actions and expected result. Use the overlay or local MCP read tools to follow the initiating Message, the Model before and after, and each Command through its reply. Report the sequence and the visible result. If no Command should run, verify that none ran.

For a rejected edit, follow the save Message to its Command and back to the conflict Message. Compare the draft and revision in the Model with the editor. Include an automated inspector check in the [project checks](/docs/concepts/automated-checks#require-evidence-for-the-changed-action). A screenshot alone cannot show which attempt produced the reply.

## Set up a workbench

For a timing bug, mount the interaction with a controlled client. Define a [case](https://effect.website/docs/v4/api/effect/ui/testing/Case) beside the component. Keep synthetic fixtures away from live transports.

::Anchor{id="choose-a-component-matrix-or-fixture-backed-vignette"}

Let reviewers release a delayed reply. Share the case URL, actions and expected outcome.

## Hand off and verify workbench changes

Choose Story for transitions, Scene for rendering and Play for running Commands. Check focus, keyboard and media in a real browser. Verify persistence against the real provider. Compare [a simulated conflict with a real write in Notes](/docs/concepts/local-first-application#compare-a-fixture-with-a-real-write).
