---
title: Application composition
description: Decide where a rule belongs, who runs it and which parts can change independently.
section: Concepts
order: 0
---

A capability is something a caller can rely on. Its contract describes the promise. A host connects the implementation to real services and owns their lifetime.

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

Keep deterministic rules in plain functions. Matching text needs only a query and a passage. Use a named Effect when an operation needs a service, resource cleanup or typed failure handling. Searching and rebuilding an index need different permissions and recovery, so expose them separately.

Use tagged unions when messages allow different actions. Dispatch each command to its operation. Group changes that must succeed together. For a transfer, fail the credit and check that the debit rolls back.

## Separate capability and transport contracts

Call the operation directly within a process. A terminal command built with `effect/cli` can open a database it owns. When a daemon alone enforces access, route requests through it. A direct write after a timeout would bypass its checks.

Across processes, prefer Effect RPC when both ends share contracts and tooling. Prefer a versioned Effect HTTP API when clients need interoperability or release independently. Either way, authenticate callers and expose only the fields and failures they may see.

Keep platform code out of browser imports. Derive validation from schemas. Test older messages before retiring a version so [offline work](/docs/concepts/local-and-distributed) can still arrive.

## Supply providers and own their lifetimes

Validate configuration before accepting work. Build shared services once per scope with a Layer. A request can borrow a connection from the host. Its transaction ends with the operation. Wait for cleanup before replacing an exclusive resource.

Keep operations independent of hosts, presentation and concrete providers. Share host wiring when several programs use the same providers. Extract a package when a consumer needs a separate dependency or release boundary.

## Change stored data safely

Replacing a provider can change which data survives. Before migrating existing data, get explicit approval for that migration. Inventory the current format, history and outstanding writes. Stop on an unknown format.

Make a verified backup and test the restore. Rehearse the upgrade on a disposable copy. Compare records and history, interrupt an upgrade and reopen the result. Account for clients still using the old format. A rollback must also protect work accepted since the backup.

For SQLite, follow the [migration procedure](/docs/references/technologies/sqlite#run-ordered-migrations) before startup.

::Anchor{id="preserve-authority-across-interactions"}

## Verify the boundary

Exercise the same agreement against controlled and real providers. A compatible type can still hide different ordering, atomicity or [retry behavior](/docs/concepts/execution-policies). Check the affected [interactions](/docs/concepts/effect-ui-integration) and plan data migration separately.

[Effect HttpApi discussion](https://www.youtube.com/watch?v=xB3YKYwoqxM&t=528s) covers derived protocols. [Backpine's walkthrough](https://www.youtube.com/watch?v=Q--UzyuNuFY&t=659s) illustrates host lifetimes.
