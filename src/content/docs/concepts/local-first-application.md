---
title: A local-first application
description: One notes capability shared by an Effect UI web app, a local server, and a CLI.
section: Concepts
order: 2
---

Use one notes application to understand the Stack: an Effect UI browser app communicates with a local Node server over internal RPC, while a CLI invokes the same core operations. SQLite persists the data. Separate web and server workspaces can form one local application with one browser-facing origin.

**`the-stack-mono` is the forthcoming runnable reference.** The structure and examples below specify its intended architecture. This site owns policy; the reference repository will own executable implementations, exact dependency pins, setup, and verification.

## Use the standard layout

```text
the-stack-mono/
├── apps/
│   ├── web/                  # Effect UI and RPC client
│   ├── server/               # Local Node backend and RPC handlers
│   └── cli/                  # Terminal interface and command runtime
├── packages/
│   ├── core/                 # Rules, operations, contracts, safe protocols
│   └── db-sqlite/            # Effect SQL implementation and migrations
├── tools/anti-slop/          # Canonical rules, provenance, and rule tests
├── tests/                    # Cross-boundary acceptance checks
├── oxlint.config.ts
├── oxfmt.config.ts
├── lefthook.yml
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── AGENTS.md
└── README.md
```

Apps contain things you run; packages contain reusable code those applications use. All are workspace packages technically. Keep one root development command and one `pnpm check` for the assembled system. Use the reference README for executable setup once it is available.

| Owner                | Responsibility                                                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`           | Components, Models, Messages, Commands, queries, and RPC client integration.                                                                  |
| `apps/server`        | Process startup, caller context, RPC handlers, provider assembly, migration readiness, resource scopes, and shutdown.                         |
| `apps/cli`           | Arguments, output, exit status, and command runtime assembly.                                                                                 |
| `packages/core`      | Domain rules, shared operations, service contracts, failures, controlled testing implementations, and safely exported transport declarations. |
| `packages/db-sqlite` | Migrations, queries, row decoding, transactions, and database integration tests.                                                              |
| `tools/anti-slop`    | Canonical lint implementation, supporting configuration, provenance, and rule tests.                                                          |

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

A small illustrative creation operation uses `Effect` and a `Notes` service from core:

```ts
const createNote = (id: string, input: string) =>
  Effect.gen(function* () {
    const title = input.trim();
    if (title.length === 0) return yield* Effect.fail(new InvalidTitle());
    const notes = yield* Notes;
    yield* notes.create(id, title);
    return { id, title };
  });
```

The server handler maps the operation's outcomes to RPC. The CLI maps the same outcomes to stdout, stderr, and exit status. Neither implements another copy of note validity or storage logic. Public HTTP, if later needed, exposes selected operations through a separate versioned protocol.

## Enforce the dependency direction

```text
web ───────────────────────> core/protocol/rpc (browser-safe)
server handlers and cli ───> core (shared operations)
host assembly ─────────────> db-sqlite (live Layer)
db-sqlite ─────────────────> core/contract (storage service)
```

Expose operations, contracts, protocols, and testing implementations through supported core entries. Limit live-provider imports to designated server and CLI assembly modules. Core never imports SQLite or hosts. Browser imports must not load filesystem access, SQLite, or backend initialization. Check relative paths, re-exports, and indirect imports as well as package names.

## Own the database lifetime

The server opens the configured workspace database through Effect SQL, completes committed migrations, then accepts operations. A failed migration blocks readiness. RPC invocations borrow the workspace client. Closing the workspace or server releases it; unmounting a web component does not.

The CLI acquires its services for the command and disposes them before exit. When CLI and server open the same file, verify migration serialization and lock/busy handling. Keep transactions short and external waits outside them. A process boundary keeps Node's blocking SQLite work out of the browser event loop; add workers for further isolation only when measured execution needs warrant them.

The provider owns atomic revision checks and persistence guarantees; core owns validity and acceptance. Transaction rollback, reopen persistence, and cleanup require real SQLite evidence. Local persistence alone does not establish synchronization between devices.

## Handle conflicts, late results, and uncertainty

An editor owns its draft. The operation owns acceptance. Carry note identity and revision through each asynchronous result. A completion for note A cannot overwrite a draft for note B.

A conflict returns the editor to a state where the user can inspect the authoritative note and resolve the change. If acknowledgment is lost, expose uncertainty and reconcile before repetition. Closing the editor cannot establish rollback. Operations that require safe replay must add an operation identity and persist deduplication/reconciliation facts atomically; a revision check alone does not provide that guarantee.

## Replace a provider through the same contract

Supply a controlled Notes implementation for consumer tests and a SQLite implementation for production. Both use the same supported agreement. A future provider must establish the required acceptance, ordering, failure, and cleanup behavior; compatible signatures alone are insufficient. If guarantees change, revise the contract with its consumers and plan data migration separately.

Start with cohesive modules in core. Extract a named capability or transport package when ownership, dependencies, reuse, or focused verification needs an enforceable boundary. Move through runnable slices and remove obsolete exports and wiring. Package count and code size alone do not justify extraction.

## Reference readiness

The reference repository will live at `the-stack-mono`; its publication link will be added when available. It owns working code and setup instead of duplicating implementation files in this documentation repository. Before calling it runnable, verify a clean checkout can:

- Install the pinned toolchain and start web, server, and CLI through documented root commands.
- Create, list, and rename the same persisted notes through UI and CLI, including a revision conflict.
- Pass pure-rule, controlled-service, Story/Scene/Play, real SQLite, boundary, and cross-host acceptance checks.
- Retrieve an operation and expected failure through Effect/OTLP telemetry and Maple Local.
- Enforce the canonical anti-slop rules through the same root gate.

Public HTTP, MCP, Python model integration, synchronization, cloud deployment, durable jobs, and generalized worker pools are extensions. A Python model provider would own subprocess messages and cleanup independently of persistence. A durable workflow additionally needs persisted progress and restart/reconciliation ownership.

Use [Effect UI](/docs/concepts/effect-ui-integration) for the interaction model and [Checks and feedback](/docs/concepts/automated-checks) for verification. Evaluate architectural changes by understanding, actual reuse, provider replacement, and time to equivalent confidence, including diagnosis and integration costs.
