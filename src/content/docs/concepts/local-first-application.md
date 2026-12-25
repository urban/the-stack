---
title: Notes case study
description: Follow a competing edit through a browser, a CLI and a shared SQLite database.
section: In practice
order: 1
---

You open a note called **Packing list** in a browser and start changing the title to **Camping**. Before you save, someone renames the same note to **Hiking** from a terminal. What should happen when you save?

**Keep both choices visible.** The browser should show the saved title and keep your draft. Only a new decision can replace **Hiking**. You can follow the edits below without running an app. The limits and layout are specific to Notes.

::Anchor{id="use-the-standard-layout"}

## Choose workspaces from requirements

Both interfaces work offline on one machine. They share validation and one SQLite file. A browser needs a local server to open the file. The CLI can open it directly because both writers enforce the same revision check inside a transaction.

| Responsibility                               | Who needs it?                         |
| -------------------------------------------- | ------------------------------------- |
| Title rules, operations and storage contract | Both callers and the storage provider |
| Browser-safe RPC declarations                | Web app and server                    |
| SQLite transactions and migrations           | Server and CLI                        |
| Configuration and provider assembly          | Both hosts share a host package       |

A CLI alone can keep assembly local. If only a daemon may authorize changes, route both clients through it and deny them direct write access. Stop the daemon and try a CLI rename. The file must stay unchanged. See [Local and distributed work](/docs/concepts/local-and-distributed).

## Compose one capability across interfaces

::::::::CapabilityDiagram{caption="One notes capability, web and CLI"}
:::::::CapabilityPart{part="host"}
:::CapabilityPart{part="host-label"}
**Hosts supply providers and own scopes**
:::

::::::CapabilityPart{part="callers"}
:::::CapabilityPart{part="branch"}
:::CapabilityPart{part="node"}
**Web app**\
Model, Messages, Commands, and queries
:::

:::CapabilityConnector
Internal Effect RPC
:::

:::CapabilityPart{part="node"}
**Server handler**\
Caller context and protocol mapping
:::
:::::

:::::CapabilityPart{part="branch"}
:::CapabilityPart{part="node"}
**CLI command**\
Arguments and terminal output
:::

:::CapabilityConnector{direct="true"}
Calls core directly
:::
:::::
::::::

:::CapabilityPart{part="operation"}
**Core notes operations**\
Shared rules and authoritative acceptance
:::

:::CapabilityConnector
Requires the storage service contract
:::

:::CapabilityPart{part="node"}
**SQLite provider**\
Queries, migrations, and transaction guarantees
:::
:::::::

:::CapabilityPart{part="legend"}
Arrows show supported use. Web and CLI share behavior. Each host supplies its own runtime and owns its resources.
:::
::::::::

## Implement the notes contract

Start with the operation that can lose a user's work. The caller supplies the revision it actually edited. `NoteId`, `NoteRevision` and `NoteTitle` are distinct brands. A draft remains editable even when it is empty.

```ts
interface NotesOperations {
  readonly renameNote: (
    id: NoteId,
    expected: NoteRevision,
    draft: string,
  ) => Effect.Effect<
    Note,
    InvalidTitle | MissingNote | RevisionConflict | StorageFailure,
    NotesStore
  >;
}
```

Decode IDs and positive revisions at each [boundary](/docs/references/technologies/typescript). Trim outer whitespace before checking the title. In this example, accept 1–120 UTF-16 code units, preserve internal newlines and reject unpaired surrogates in IDs and titles. Round-trip accepted text through RPC and SQLite.

The implementation validates the draft before handing it to the store. The store compares revisions while it holds the write transaction.

```ts
const renameNote: NotesOperations["renameNote"] = (id, expected, draft) =>
  Effect.gen(function* () {
    const title = yield* validateTitle(draft);
    const store = yield* NotesStore;
    return yield* store.rename(id, expected, title);
  });
```

The store accepts only a validated `NoteTitle`. Within one transaction it checks the expected revision, updates the title, advances the revision and appends one history event. If appending fails, roll back the update. A missing ID yields `MissingNote`. A stale revision yields `RevisionConflict` with the current note and changes nothing.

List, create and rename can all report `StorageFailure`. Only create and rename can reject a title. Only rename can report a missing note or conflict. Preserve those distinctions in RPC. History retains old titles and a conflict discloses the current title. Review access to both before introducing another audience.

::Anchor{id="enforce-the-dependency-direction"}
::Anchor{id="replace-a-provider-through-the-same-contract"}

## Check the hosts

The CLI and RPC handlers call the same operations. The CLI prints the accepted note as JSON on success. On conflict it leaves standard output empty, reports the current revision on standard error and exits with status 1. The browser uses the typed conflict to show both titles.

::Anchor{id="validate-configuration-before-startup"}
::Anchor{id="own-the-database-lifetime"}

Both hosts validate configuration and wait for [SQLite migrations](/docs/references/technologies/sqlite) before accepting work. Try an invalid port, then force an upgrade to fail on a disposable copy. Check that no listener opens and the CLI cannot write through a failed upgrade. Compare the data and migration history before and after.

## Handle conflicts, late results, and uncertainty

Keep create and rename drafts separate. Capture the note ID, revision, submitted title and attempt when saving. Accept a successful reply only for the pending attempt, the same note, the next revision and the normalized title. A late reply cannot clear a newer edit. Here drafts live in memory and disappear on reload. If drafts must survive closing the tab, persist them separately and reopen to check.

::Anchor{id="reference-readiness"}
::Anchor{id="run-the-notes-app"}

## Follow the competing edits

| Action                                                                 | Browser                                       | Database                                    |
| ---------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------- |
| Open revision 1 and type **Camping**.                                  | Draft **Camping**, based on **Packing list**. | **Packing list**, revision 1.               |
| The CLI renames revision 1 to **Hiking**.                              | Still editing revision 1.                     | **Hiking**, revision 2.                     |
| Save **Camping** against revision 1.                                   | Conflict. Show **Hiking** beside **Camping**. | Still **Hiking**, revision 2. No new event. |
| Review both titles and explicitly save **Camping** against revision 2. | Show the acknowledged title.                  | **Camping**, revision 3. One new event.     |

Reopen the note from each interface. Both should read **Camping** at revision 3. Reverse the order so the CLI submits the stale edit. The same revision rule must protect the browser's accepted change.

## Review a lost reply

Now create a second note. The server assigns a fresh ID on each create. Suppose it commits but the reply never arrives. Matching titles cannot identify the request. Sending the same title again could create a duplicate.

Block writes while the result is uncertain. Refresh the list for review. Drop the reply after commit and fail the first refresh. Check that both drafts survive, writes stay blocked and the next successful refresh shows one new note. Automatic replay would require [a stable request identity and a recorded outcome](/docs/concepts/execution-policies#separate-retry-from-fallback).

## Compare a fixture with a real write

Give a Workbench fixture the stale draft and a simulated conflict. In [Effect UI DevTools](/docs/concepts/effect-ui-integration#inspect-an-interaction), follow the submit Message, the pending Model, the rename Command and the conflict Message. The final Model should retain **Camping** and display **Hiking**.

The fixture can pass even if the database accepts stale writes. Repeat the two edits with a real browser and a second writer, then inspect the stored revision and history.

## Compare retry policies

A read-only lookup can retry a transient failure within a deadline. Fail its first attempt and check that the second returns the note. Stall the response body and check that the deadline covers decoding and releases the connection. For a create, make one attempt. A timeout ends the wait but cannot undo a commit.

## Check an approved rename

Suppose an agent may propose **Camping** and a person must approve it. Bind the decision to the exact note, revision and title. Only a trusted host can deliver the decision. If the CLI commits **Hiking** first, approval for revision 1 is stale.

The writer rechecks permission, expiry and revision. Commit a `Renamed` receipt with the change and history. Interrupt delivery just after commit and resume. The same receipt should return with no second event. Review [access and recovery](/docs/concepts/agent-workflows#verify-restart-and-replay), including who can see declined proposals. Ordinary direct edits need no approval workflow.

## Inspect checks and traces

Try importing the SQLite driver through a browser-facing re-export. A boundary check should reject that path and allow the shared RPC declarations.

Use disposable titles for a successful rename and a stale attempt. Inspect the exported OTLP payloads, then retrieve both traces by ID in [Maple Local](/docs/references/technologies/maple). For each rename, match the storage span to its parent and check the outcome. Neither the exported data nor the stored traces should contain a title. Reopen the database to confirm which write survived.
