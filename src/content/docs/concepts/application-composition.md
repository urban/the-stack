---
title: Application composition
description: Decide where a rule belongs, who runs it and which parts can change independently.
section: Concepts
order: 0
---

A capability is something a caller can rely on. Its contract describes the promise. A host connects the implementation to real services and owns their lifetime.

:::Composition{caption="From a contract to a verified capability"}

1. **Define the promise**\
   State the contract callers can rely on.
2. **Identify the owner**\
   Decide who enforces the rules and owns resources.
3. **Choose the simplest design**\
   Keep calculations pure. Make dependencies explicit.
4. **Verify the result**\
   Test each risk where its consequences are visible.

:::

## Write the specification first

Put the public declaration beside its behavioral examples. For an indexed search, read `Effect<A, E, R>` as three questions. What does success return? Which typed failures can callers handle? Which services must the host supply?

```ts
type Search = (query: SearchQuery) => Effect.Effect<SearchResults, IndexUnavailable, SearchIndex>;
```

`SearchQuery` is validated input. State whether results may be stale. An empty list means the search found nothing. An unavailable index cannot establish that. Keep these cases visible in tests.

## Give each responsibility one owner

| Decision                            | Owner                                                            |
| ----------------------------------- | ---------------------------------------------------------------- |
| Which passages match?               | A pure function applies rules to explicit inputs.                |
| Which documents may the caller see? | The operation enforces permission, including what errors reveal. |
| How are records read?               | A single-file CLI can call a file helper directly.               |
| Who supplies a shared index?        | The host builds it with a Layer and owns cleanup.                |

Introduce an Effect service when callers need the same contract across providers or share a resource with its own lifetime. A CLI and a remote worker can then use different indexes under the same freshness rule.

If people edit Markdown directly, the files are authoritative. An index is rebuildable. A [transactional store](/docs/references/technologies/sqlite) that owns the records must preserve them across upgrades.

## Name each domain operation

Keep deterministic rules in plain functions. Matching needs only a query and a passage. Use a named Effect for services, cleanup or typed failure handling. Expose search and index rebuild separately when their permissions or failures differ.

Use tagged unions for messages that allow different actions. Group changes that must succeed together. [Test rollback and replay separately](/docs/concepts/automated-checks#what-could-go-wrong).

## Separate capability and transport contracts

Call the operation directly within a process. A terminal command built with `effect/cli` can open a database it owns. When a daemon alone enforces access, route requests through it. A direct write after a timeout would bypass its checks.

Across processes, prefer Effect RPC when both ends share contracts and tooling. Prefer a versioned Effect HTTP API when clients need interoperability or release independently. Either way, authenticate callers and expose only the fields and failures they may see.

Keep platform code out of browser imports. Derive validation from schemas. Test older messages before retiring a version so [offline work](/docs/concepts/local-and-distributed) can still arrive.

## Supply providers and own their lifetimes

Validate configuration before accepting work. Build services once per scope. A request can borrow a database connection. Its transaction ends with the operation. Wait for cleanup before replacing an exclusive resource.

Keep operations independent of hosts, presentation and concrete providers. Share wiring when hosts use the same providers. Extract a package for a separate dependency or release boundary.

## Change stored data safely

Replacing a provider can change which data survives. Before migrating existing data, get explicit approval for that migration. Inventory the current format, history and outstanding writes. Stop on an unknown format.

Make a verified backup and test the restore. Rehearse the upgrade on a disposable copy. Compare records and history, interrupt an upgrade and reopen the result. Account for clients still using the old format. A rollback must also protect work accepted since the backup.

For SQLite, follow the [migration procedure](/docs/references/technologies/sqlite#run-ordered-migrations) before startup.

::Anchor{id="preserve-authority-across-interactions"}

## Verify the boundary

Exercise the same agreement against controlled and real providers. A compatible type can still hide different ordering, atomicity or [retry behavior](/docs/concepts/execution-policies). Check the affected [interactions](/docs/concepts/effect-ui-integration) and plan data migration separately.

[Effect HttpApi discussion](https://www.youtube.com/watch?v=xB3YKYwoqxM&t=528s) covers derived protocols. [Backpine's walkthrough](https://www.youtube.com/watch?v=Q--UzyuNuFY&t=659s) illustrates host lifetimes.
