---
title: Mono case study
description: Follow a change from the Notes editor or CLI to a local SQLite database.
section: In practice
order: 1
---

[The Stack Mono](https://github.com/urban/the-stack-mono) shows one local-first application. Two interfaces can edit the same note. A stale edit must preserve the user's draft and the other writer's change.

The layout, title rules and limits below belong to Notes. Use [Application composition](/docs/concepts/application-composition) and [Local and distributed work](/docs/concepts/local-and-distributed) to choose boundaries for another product.

::Anchor{id="use-the-standard-layout"}

## Choose workspaces from requirements

Both interfaces need the same validation and access to one file. The browser needs a Node process for SQLite. The CLI can open the file directly because the database serializes writes. A product with a single authorized daemon would route both interfaces through it.

```text
apps/web             Effect UI and RPC client
apps/server          Local Node server and RPC handlers
apps/cli             Terminal commands
packages/core        Contracts, operations and browser-safe RPC
packages/db-sqlite   Transactions and migrations
packages/host        Shared configuration and service assembly
```

The [workspace catalog](https://github.com/urban/the-stack-mono/blob/main/pnpm-workspace.yaml) pins versions. Each workspace declares what it imports. Only host assembly selects the live database.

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

Read [the declaration](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/contract.ts) before the [implementation](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/notes.ts). `NoteId`, `NoteRevision` and `NoteTitle` are distinct brands. The editor keeps raw text until core validates it. The store accepts only a validated title.

```ts
interface NotesOperations {
  // Creation excerpt. The full interface also declares listNotes and renameNote.
  readonly createNote: (
    id: NoteId,
    input: string,
  ) => Effect.Effect<Note, InvalidTitle | StorageFailure, Caller | NotesStore>;
}
```

The implementation uses that signature directly.

```ts
export const createNote: NotesOperations["createNote"] = Effect.fn("notes.create")(
  function* (id, input) {
    const caller = yield* Caller;
    yield* Effect.annotateCurrentSpan("caller.source", caller.source);
    const title = yield* titleValue(input);
    const store = yield* NotesStore;

    return yield* store.create(id, title);
  },
);
```

All three operations can return `StorageFailure`. List needs no other domain error. Create and rename can reject an invalid title. Only rename can report a missing note or a revision conflict. The [RPC schemas](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/protocol/rpc.ts) follow the same distinctions.

Notes validates titles after trimming. It accepts 1–120 UTF-16 code units and preserves internal newlines. IDs and titles reject unpaired surrogates so accepted values survive storage unchanged. Each accepted write commits one revision and one `note_events` row together. History retains old titles. A conflict exposes the current note. Review both disclosures before adding an audience.

::Anchor{id="enforce-the-dependency-direction"}
::Anchor{id="replace-a-provider-through-the-same-contract"}

## Check the hosts

The [CLI](https://github.com/urban/the-stack-mono/blob/main/apps/cli/src/main.ts) and [RPC handlers](https://github.com/urban/the-stack-mono/blob/main/apps/server/src/server.ts) call the same operations. The CLI prints JSON on success. A conflict leaves stdout empty, reports the current revision on stderr and exits with status 1.

::Anchor{id="validate-configuration-before-startup"}
::Anchor{id="own-the-database-lifetime"}

[Both hosts](https://github.com/urban/the-stack-mono/blob/main/packages/host/src/runtime.ts) validate configuration and wait for [SQLite migrations](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/notes.ts) before accepting work. Try `NOTES_PORT=0 pnpm server`. Startup should fail without a listener. The example allows eight concurrent RPC handlers and 64 KiB request bodies. Connection queues and lock waits need separate limits.

## Handle conflicts, late results, and uncertainty

The [editor](https://github.com/urban/the-stack-mono/blob/main/apps/web/src/NotesApp.ts) keeps separate create and rename drafts. A rename reply must match the pending attempt, target, next revision and normalized title. A conflict keeps the draft for review. Reloading the page discards both drafts.

The [client](https://github.com/urban/the-stack-mono/blob/main/apps/web/src/http.ts) allows one attempt and five seconds through decoding. A timeout ends the wait. It cannot undo a committed write.

## Review a lost reply

The server assigns a new ID on each create. Repeating the title could create a second note. The browser blocks writes until a successful refresh. The user can inspect the result, but matching text cannot identify the request. Automatic replay would require [repeat safety](/docs/concepts/execution-policies#separate-retry-from-fallback).

The [browser test](https://github.com/urban/the-stack-mono/blob/main/tests/notes.browser.test.ts) drops a real reply after commit, fails the first refresh and checks that the other draft survives. The [cross-host test](https://github.com/urban/the-stack-mono/blob/main/tests/rpc-cli.test.ts) checks stored results and competing writers.

```sh
pnpm exec vitest run --project browser tests/notes.browser.test.ts
pnpm exec vitest run --project node tests/rpc-cli.test.ts
```

::Anchor{id="reference-readiness"}

## Run the Notes app

1. Follow [Mono's quick start](https://github.com/urban/the-stack-mono#quick-start) with a disposable database. Open two terminals in the same checkout.
2. Start `pnpm dev`. Create a note in the browser and edit its title without saving.
3. Run `pnpm notes list` in the other terminal. Use the ID and revision in `pnpm notes rename <id> <revision> "Changed"`.
4. Select **Save title** in the browser. Compare the draft and the saved title. Retry after review and reopen to check persistence.

## Compare a fixture with a real write

Run `pnpm workbench` in Mono and open `StackNotes/rename-conflict`. Save the stale edit. In Effect UI DevTools follow `SubmittedRename` into `Saving`. The `notes/Rename` Command returns `RenameFailed` with a conflict. The editor keeps the draft based on revision 1 and displays revision 2.

Run `pnpm test:devtools` to check that sequence in Chromium through the inspector. The [fixture](https://github.com/urban/the-stack-mono/blob/main/apps/web/src/NotesApp.cases.ts) runs in memory. The [browser test](/docs/concepts/local-first-application#review-a-lost-reply) checks recovery against a real write.

## Compare retry policies

The [synthetic lookup](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/http-policy.test.ts) exercises retry and fallback. The Notes client makes one attempt because replaying a create could duplicate it.

```sh
pnpm exec vitest run --project node packages/core/src/http-policy.test.ts
```

## Check an approved rename

The ordinary app needs no workflow runner. The [optional approval test](https://github.com/urban/the-stack-mono/blob/main/tests/review.test.ts) uses one local runner. An approved rename can become stale. Only a `Renamed` receipt confirms the write. The workflow and application stores can both retain proposed titles after decline. Review [access and recovery](/docs/concepts/agent-workflows#verify-restart-and-replay).

```sh
pnpm exec vitest run --project node tests/review.test.ts
```

## Inspect checks and traces

The Stack and Mono require a pull request and the GitHub Actions `check` job on `main`. Run Mono’s [boundary checks](https://github.com/urban/the-stack-mono/blob/main/tests/boundaries.ts) and lint examples in its checkout.

```sh
pnpm exec vitest run --project node tests/boundaries.test.ts
pnpm test:lint
pnpm audit:unused
```

The [unused code audit](https://github.com/urban/the-stack-mono/blob/main/scripts/audit-unused.ts) shares the boundary scanner. Review its entry points and candidates after retiring a caller. Workbench discovers cases by glob and the optional review host has its own public entry point. Neither needs an import from the running app.

Install [Maple Local](https://github.com/urban/the-stack-mono#inspect-backend-traces) before running Mono's `pnpm check`. The cross-host test captures outgoing OTLP payloads. Run `pnpm test:maple` to retrieve the successful and stale renames from a disposable store. Each `notes.rename` span must have a `sqlite.notes.rename` child with the same outcome. Neither trace should contain the test titles.

[Mono’s checks](https://github.com/urban/the-stack-mono#verify-the-implementation) include both `pnpm test:maple` and `pnpm test:devtools`. For a different operation, show the evidence from that operation too.
