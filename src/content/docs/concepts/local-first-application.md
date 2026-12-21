---
title: A local-first application
description: One notes capability shared by an Effect UI web app, a local server, and a CLI.
section: Concepts
order: 2
---

Use one notes application to understand the Stack: an Effect UI browser app communicates with a local Node server over internal RPC, while a CLI invokes the same core operations. SQLite persists the data. Separate web and server workspaces can form one local application with one browser-facing origin.

Run [The Stack Mono](https://github.com/urban/the-stack-mono) alongside this guide. Start with the [specification](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/contract.ts) and [core operations](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/notes.ts), then follow a rename through the [SQLite adapter](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/notes.ts) to see where the revision check happens.

## Use the standard layout

```text
the-stack-mono/
├── apps/
│   ├── web/                  # Effect UI and RPC client
│   ├── server/               # Local Node backend and RPC handlers
│   └── cli/                  # Terminal interface and command runtime
├── packages/
│   ├── core/                 # Rules, operations, contracts, safe protocols
│   ├── db-sqlite/            # Effect SQL implementation and migrations
│   └── host/                 # Local service assembly for the CLI and server
├── tests/                    # Cross-boundary acceptance checks
├── .changeset/config.json    # Private package versioning
├── tooling/defaults/         # Portable Mono configuration
├── oxlint.config.ts
├── oxfmt.config.ts
├── lefthook.yml
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── AGENTS.md
└── README.md
```

Apps contain things you run. Packages contain reusable code. Give each workspace a private ESM manifest, declare the dependencies it uses and link local packages with `workspace:*`. Use the [default pnpm catalog](/docs/references/technologies/pnpm) for exact external pins and [Changesets](/docs/references/technologies/changesets) for private package versions and changelogs. Keep one root lockfile, development command and `pnpm check` for the assembled system.

## Choose workspaces from requirements

For each user action, identify where it starts, who can accept it, which data must survive and how to observe success or failure. Combine the rows that apply. Leave out unused workspaces.

| Requirement                                               | Owner and implementation                                                                                                                                                  | Evidence                                                                                              |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Browser interaction                                       | `apps/web` uses Effect UI and `effect/ui/kit` controls, Model, Messages, pure update/view, Commands and Query for backend reads.                                          | Story, Scene and Play for interactions, a Vite build and a Playwright browser journey.                |
| Browser access to local Node services                     | `apps/server` runs on loopback with `@effect/platform-node`. Web and server use `effect/rpc` over HTTP with NDJSON at `/rpc`. Proxy from Vite for one browser origin.     | Exercise the real client and server, including a serialized failure, readiness and shutdown.          |
| Terminal interaction                                      | `apps/cli` parses arguments with `effect/cli` and runs operations directly via the Node runtime.                                                                          | Invoke the command and inspect output, errors and exit status.                                        |
| Operations shared across interfaces or a storage contract | `packages/core` owns rules, Effect operations, Schema contracts, typed failures and controlled implementations. Add browser-safe RPC declarations for a network boundary. | Exercise the same operation through controlled services and its real callers. Check import direction. |
| Durable local records                                     | `packages/db-sqlite` implements the core contract with Effect SQL and `@effect/sql-sqlite-node`. Own migrations, row decoding, constraints and transactions here.         | Migrate a temporary file, test rollback, close and reopen it.                                         |
| Multiple Node hosts sharing configuration and providers   | `packages/host` assembles scoped Layers for the configured database, caller context and Effect OTLP traces. Each process owns its own runtime.                            | Run both hosts against one file, inspect emitted spans and verify cleanup.                            |

A simple command can keep its pure logic in `apps/cli`. Add core and SQLite for durable records, keeping assembly local to the CLI. For a browser using that storage without a CLI, use web, server, core and SQLite with assembly in the server. Combine both interfaces and extract host assembly for the six workspaces above. A browser-only calculator can keep state in its Model without a server, transport or storage. Apply the same decisions to new capabilities before introducing another package.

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
Arrows show supported use. Web and CLI share behavior; each host supplies its own runtime and owns its resources.
:::
::::::::

Start the demonstration with create, list, and rename. A rename takes note identity, expected revision, and a new title. The operation validates the title and requests an atomic update through its storage contract. Success returns the accepted note and new revision; a stale revision returns a declared conflict. Schema decoding at RPC entry does not replace these domain rules, which also apply to direct CLI calls.

## Implement the notes contract

Separate the specification from the implementation. In `packages/core/src/contract.ts`, declare the operation signatures, service and schemas. The [implementation](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/notes.ts) and [RPC declarations](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/protocol/rpc.ts) use those definitions.

- `NoteId` is a nonempty, well-formed Unicode string and `NoteRevision` a positive safe integer. Decode them at CLI, RPC and storage boundaries.
- `RenameInput.title` is editable text. Core trims and validates it. Only a branded `NoteTitle` can enter the store or appear in an accepted `Note`. See [how the brands work](/docs/references/technologies/typescript#brand-domain-values).
- Review who can see `RevisionConflict.current` and the title retained in each event. Revisit both before sharing the local application with other people or an agent.

Export separate named Effect operations `createNote`, `listNotes` and `renameNote` from core. Both CLI and RPC call these operations. Core requests `NotesStore` through its contract. Keep the following rules for equivalent notes requirements.

Follow [the named operation rule](/docs/concepts/application-composition#name-each-domain-operation) through core, separate store methods and internal RPC declarations. Check each CLI command and RPC handler against the same core Effect. Each RPC error schema should describe only the failures that can reach that caller.

| Core operation              | Expected failures in core and RPC                                    |
| --------------------------- | -------------------------------------------------------------------- |
| `listNotes`                 | `StorageFailure`                                                     |
| `createNote`                | `InvalidTitle`, `StorageFailure`                                     |
| `renameNote`                | `InvalidTitle`, `NoteNotFound`, `RevisionConflict`, `StorageFailure` |
| `deleteNote` (if requested) | `NoteNotFound`, `RevisionConflict`, `StorageFailure`                 |

Keep validation in core. The store accepts validated titles and has no title validation failure. Compose shared transactional and audit logic behind its methods. Avoid a single `changeNote(Change)` backed by `store.apply(change)` and a generic `Change` RPC. That contract would force delete callers to handle invalid titles.

- On create and rename, use JavaScript `trim()` and require a resulting `length` of 1–120 UTF-16 code units. Require well-formed Unicode. Reject unpaired surrogates so SQLite cannot silently change the value. Preserve emoji, internal newlines and other internal whitespace. Return `InvalidTitle` before writing on failure. Use browser controls that preserve multiline input.
- Create at revision 1. Check the expected revision atomically on rename and increment it once. Insert exactly one `note_events(note_id, revision, title)` row with the resulting revision and normalized title in the same transaction as each accepted write. An event insert failure rolls back the note change.
- A stale write changes neither table. Return `RevisionConflict` with the current note. Retain the unsaved draft for review and retry.

**Only when delete is requested**, extend Mono with `deleteNote` and a deletion event. Check the expected revision, remove the active note and append one event with the same ID, next revision, last normalized title and `kind` of `delete` atomically. Preserve earlier events, including after restart. Add the kind column through a new migration for existing schemas, leaving unknown historical kinds null. Record create and rename kinds on new writes. Apply the same conflict and rollback guarantees.

Read the creation signature in `NotesOperations` first. The caller supplies a note ID and raw text. A successful call returns an accepted note. Both the caller context and the storage service must be present.

```ts
interface NotesOperations {
  // Creation excerpt. The full interface also declares listNotes and renameNote.
  readonly createNote: (
    id: NoteId,
    input: string,
  ) => Effect.Effect<Note, InvalidTitle | StorageFailure, Caller | NotesStore>;
}
```

The implementation uses that signature directly. `Effect.fn` names the operation for tracing. The body delegates title validation to `titleValue` and returns the provider's accepted note, including its revision.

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

The [server handler](https://github.com/urban/the-stack-mono/blob/main/apps/server/src/server.ts) maps the operation's outcomes to RPC. The [CLI](https://github.com/urban/the-stack-mono/blob/main/apps/cli/src/main.ts) maps the same outcomes to stdout, stderr, and exit status. Neither implements another copy of note validity or storage logic. Public HTTP, if later needed, exposes selected operations through a separate versioned protocol.

For scripts, use `node apps/cli/src/main.ts list` from Mono's root. A successful list writes a JSON array to stdout. Create and rename each return one JSON note. Domain failures leave stdout empty, report a tag and explanation on stderr and exit with status 1. A conflict reports the current revision. Run `list` to inspect the title before retrying. Diagnostics can also appear on stderr after success, so check the exit status.

## Enforce the dependency direction

```text
web ───────────────────────> core/protocol/rpc (browser-safe)
server handlers and cli ───> core (shared operations)
host assembly ─────────────> db-sqlite (live Layer)
db-sqlite ─────────────────> core/contract (storage service)
```

Expose operations, contracts, protocols, and testing implementations through supported core entries. In Mono, the server and CLI use shared assembly in `packages/host`. Only that assembly imports the live database provider. Core never imports SQLite or hosts. Browser imports must not load filesystem access, SQLite, or backend initialization. Check relative paths, re-exports, and indirect imports as well as package names.

## Validate configuration before startup

[Mono's hosts](https://github.com/urban/the-stack-mono/blob/main/packages/host/src/runtime.ts) decode the database path and trace destination before opening storage. `NOTES_DB` must name a file. The path cannot be blank, padded with whitespace or end in a slash. Use a full HTTP or HTTPS URL without credentials or a fragment for `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`. The server and Vite proxy share the [port parser](https://github.com/urban/the-stack-mono/blob/main/packages/host/src/port.ts) for `NOTES_PORT` (1–65535). Keep development on loopback. Caller metadata provides no authentication.

Try `NOTES_PORT=0 pnpm server`. A startup error should identify the key or subsystem on stderr without echoing the supplied value or opening the listener. CLI help and argument errors should leave the workspace untouched.

## Own the database lifetime

Use [Effect SQL Migrator](/docs/references/technologies/sqlite#run-ordered-migrations) for every SQLite schema. In Mono, `Migrator.fromRecord` defines `001_notes` for notes and events and `002_event_history` for a nonunique index on `note_events(note_id, revision)`. The provider completes `SqliteMigrator.run({ loader: migrations })` before supplying the store to the CLI or server. Reserve the writer before checking a known history prefix and the corresponding schema. Verify the complete ledger and schema after migration, before commit. A failed migration blocks the CLI operation and server listener. RPC invocations borrow the workspace client. Closing the workspace or server releases it; unmounting a web component does not.

The CLI acquires its services for the command and disposes them before exit. When CLI and server open the same file, verify migration serialization and lock/busy handling. Keep transactions short and external waits outside them. A process boundary keeps Node's blocking SQLite work out of the browser event loop; add workers for further isolation only when measured execution needs warrant them.

Mono allows eight concurrent RPC handlers and rejects request bodies over 64 KiB with HTTP 413. Connections and queued requests can still accumulate. A SQLite lock wait can block the Node event loop for up to one second per wait. Only the switch to WAL after migration retries a lock timeout, twice at 10 ms intervals. These are local example limits. Choose limits from the application's load and recovery requirements.

Run `pnpm exec vitest run --project node tests/rpc-cli.test.ts` in Mono. Competing CLI processes should migrate once. Two renames against the same revision should produce one winner and one conflict. Check that a rejected upgrade leaves old data intact and neither host admits work.

The provider owns atomic revision checks and persistence guarantees; core owns validity and acceptance. Transaction rollback, reopen persistence, and cleanup require real SQLite evidence. Local persistence alone does not establish synchronization between devices.

## Handle conflicts, late results, and uncertainty

Guard the [editor transitions](/docs/concepts/effect-ui-integration#model-meaningful-transitions) with the pending attempt, target and revision. Check the values in the reply before clearing a draft. A revision conflict invites review. An uncertain outcome requires reconciliation. Closing the editor cannot establish rollback.

The [Notes client](https://github.com/urban/the-stack-mono/blob/main/apps/web/src/http.ts) makes one attempt per invocation and allows five seconds for the decoded reply, including the body. It rejects redirects. Run `pnpm exec vitest run --project node tests/notes-client.test.ts` to hold a real loopback response open after headers. The test observes `TimeoutError`, a disconnected response and just one request. Cancellation ends the local wait. A write may already have committed.

## Review a lost reply

The browser sends a title. The server assigns a fresh ID, commits the note with its event and sends a reply. If the connection drops after commit, the browser cannot infer whether the write succeeded. A second create can produce a second note even though the types are unchanged.

The [RPC test](https://github.com/urban/the-stack-mono/blob/main/tests/rpc-cli.test.ts) discards a real reply after acceptance and checks that one request produced one stored note. The [UI test](https://github.com/urban/the-stack-mono/blob/main/apps/web/src/NotesApp.test.ts) checks that another submit stays blocked until refresh. Let the user inspect the result. Matching titles alone cannot identify a particular request. Safe automatic replay would need a stable operation identity and an atomic deduplication record.

With Chromium installed, run `pnpm exec vitest run --project browser tests/notes.browser.test.ts` in Mono. The [browser test](https://github.com/urban/the-stack-mono/blob/main/tests/notes.browser.test.ts) drops a reply after the real RPC call, forces a failed refresh and then restores connectivity. Both write buttons stay disabled until a successful refresh reveals the saved note. The other draft survives. The suite also exercises multiline keyboard input, conflict recovery and explicit discard against SQLite.

## Replace a provider through the same contract

Supply a controlled NotesStore implementation for consumer tests and a SQLite implementation for production. Both use the same supported agreement. A future provider must establish the required acceptance, ordering, failure, and cleanup behavior; compatible signatures alone are insufficient. If guarantees change, revise the contract with its consumers and plan data migration separately.

Start with cohesive modules in core. Extract a named capability or transport package when ownership, dependencies, reuse, or focused verification needs an enforceable boundary. Move through runnable slices and remove obsolete exports and wiring. Package count and code size alone do not justify extraction.

::Anchor{id="reference-readiness"}

## Run the Notes app

Install the dependencies from [Mono's quick start](https://github.com/urban/the-stack-mono#quick-start) in a fresh checkout. Open two terminals at the repository root so the server and CLI use the same `.data/notes.sqlite` file. To use a disposable database elsewhere, set `NOTES_DB` to the same absolute path in both terminals.

1. Start `pnpm dev` and open `http://127.0.0.1:4324`. Create a note, then edit its title without saving.
2. In the second terminal, run `pnpm notes list`. Substitute the note's ID and revision into `pnpm notes rename <id> <revision> "Changed"`.
3. Click **Save title** in the browser. Check that the editor warns about the conflict, preserves your draft, and shows the CLI title in the list.
4. Review the change and save again. Restart the server and confirm the final title in both interfaces.

Use [Mono's verification instructions](https://github.com/urban/the-stack-mono#verify-the-implementation) to check the implementation from a clean checkout.

- Install the pinned toolchain and start web, server, and CLI through documented root commands.
- Create, list, and rename the same persisted notes through UI and CLI, including a revision conflict.
- Pass pure-rule, controlled-service, Story/Scene/Play, real SQLite, boundary, and cross-host acceptance checks.
- Retrieve an operation and expected failure through Effect/OTLP telemetry and Maple Local.
- Reject representative type and Effect errors through the root lint command and accept their corrected forms.

Public HTTP, MCP, Python model integration, synchronization, cloud deployment, durable jobs, and generalized worker pools are extensions. A Python model provider would own subprocess messages and cleanup independently of persistence. The optional [Cluster harness](/docs/concepts/agent-workflows) uses a separate message database and commits an approved rename with its receipt and event in the Notes database. The ordinary Notes hosts do not start a runner.

Use [Effect UI](/docs/concepts/effect-ui-integration) for the interaction model and [Checks and feedback](/docs/concepts/automated-checks) for verification. Evaluate architectural changes by understanding, actual reuse, provider replacement, and time to equivalent confidence, including diagnosis and integration costs.
