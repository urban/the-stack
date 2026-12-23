---
title: Application composition
description: Decide where a rule belongs, who runs it and which parts can change independently.
section: Concepts
order: 0
---

Start with one action. A capability is the behavior other parts of the application can rely on. Its contract describes the promise. A host is the program that connects the implementation to real services and resources.

:::Composition{caption="From a contract to a verified capability"}

1. **Define the contract**\
   Name what the capability does, guarantees, and owns.
2. **Compose the behavior**\
   Keep decisions pure and operational dependencies explicit.
3. **Supply implementations**\
   The host selects providers and resource scopes.
4. **Verify the agreement**\
   Exercise behavior through controlled dependencies and real integrations.

:::

## Write the specification first

For a shared operation, put the public declaration beside its behavioral examples. Read `Effect<A, E, R>` as three questions. What does success return? Which typed failures can the caller handle? What services must the host provide?

Consider a search tool for a folder of documents.

```ts
type Search = (query: SearchQuery) => Effect.Effect<SearchResults, IndexUnavailable, SearchIndex>;
```

`SearchQuery` is validated input. State whether results may be stale. An empty list means the search found nothing. An unavailable index cannot establish that. Keep these cases visible in tests.

## Give each responsibility one owner

| Decision                               | Owner                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------ |
| Which passages match?                  | A pure function applies rules to explicit inputs.                        |
| Which documents may the caller see?    | The operation enforces permission, including what errors reveal.         |
| How are records read?                  | An Effect service exposes a narrow contract. Its provider implements it. |
| Which provider runs, and for how long? | The host supplies a Layer and owns its scope.                            |

If people edit Markdown directly, the files are authoritative. The search index can be rebuilt. If the app owns a transactional ledger, the store must preserve accepted records through upgrades. Choose [storage](/docs/references/technologies/sqlite) after deciding what can be lost.

## Name each domain operation

Give each distinct intent a named, independently callable Effect. Keep inputs, success, failures and services specific. Searching an index and rebuilding it need different permissions and failure handling. Share the underlying rules.

Use tagged unions for messages, transitions, events and queued commands. Dispatch each command to its operation. Group changes that must succeed together. For a transfer between accounts, fail the credit and check that the debit rolls back.

## Separate capability and transport contracts

Use `effect/cli` for terminal commands. A CLI can call an operation directly when it owns the resources. If a daemon controls access to a shared store, go through the daemon. Falling back to a direct write after a timeout would skip its checks.

Use Effect RPC for internal calls between application processes. Use a versioned Effect HTTP contract for public clients. Derive clients and validation from schemas where possible. Adapters authenticate the caller, translate messages and expose only the fields and failures that audience needs.

Keep browser imports free of platform code. When clients update independently, test old and new messages together. Plan how to retire incompatible versions without stranding [offline work](/docs/concepts/local-and-distributed).

## Supply providers and own their lifetimes

Validate configuration before accepting work. Use a Layer to build shared services once per intended scope. A request can borrow a database from the host. The transaction ends with the operation and the connection stays available for the next request. Wait for cleanup before replacing an exclusive resource.

Keep operations independent of hosts, presentation and concrete providers. Start with modules. Extract a package when a real consumer needs a separate dependency or release boundary. Share host wiring when several programs use the same providers.

## Change stored data safely

Replacing a provider can change which data survives. Before migrating existing data, get explicit approval for that migration. Inventory the current format, history and outstanding writes. Stop on an unknown format.

Make a verified backup and test the restore. Rehearse the upgrade on a disposable copy. Compare records and history, interrupt an upgrade and reopen the result. Account for clients still using the old format. A rollback must also protect work accepted since the backup.

For database startup, follow the [SQLite migration procedure](/docs/references/technologies/sqlite#run-ordered-migrations).

::Anchor{id="preserve-authority-across-interactions"}

## Verify the boundary

Exercise the same agreement against controlled and real providers. A compatible type can still hide different ordering, atomicity or [retry behavior](/docs/concepts/execution-policies). Check the affected [interactions](/docs/concepts/effect-ui-integration) and plan data migration separately.

[Effect HttpApi discussion](https://www.youtube.com/watch?v=xB3YKYwoqxM&t=528s) covers derived protocols. [Backpine's walkthrough](https://www.youtube.com/watch?v=Q--UzyuNuFY&t=659s) illustrates host lifetimes.
