---
name: SQLite through Effect SQL
role: Persist local application data behind Effect service contracts.
principles:
  - id: specifications
    reason: Review migrations alongside operations to see which data persists, including history and deleted records.
  - id: contracts
    reason: Domain operations request storage guarantees without importing a driver.
  - id: explicit-behavior
    reason: Transactions, migration readiness, and database lifetime have explicit owners.
  - id: early-feedback
    reason: Temporary file-backed databases give direct evidence of persistence and rollback.
resources:
  - label: Effect Node SQLite client
    href: https://effect.website/docs/v4/api/sql-sqlite-node/SqliteClient
    description: Check scoped construction, runtime requirements, and synchronous driver behavior.
  - label: Effect SQL client
    href: https://effect.website/docs/v4/api/effect/sql/SqlClient
    description: Use parameterized statements and Effect-managed transactions.
  - label: Effect SQLite migrator
    href: https://effect.website/docs/v4/api/sql-sqlite-node/SqliteMigrator
    description: Run ordered schema migrations before accepting operations.
related:
  - effect
catalog:
  order: 11
  slugs:
    - sqlite
  role: SQLite through Effect SQL is the default for local transactions.
---

Prefer SQLite through Effect SQL when a local operation must update several records together. If people edit source files directly, leave those files authoritative. A derived index can be rebuilt. Synchronizing devices needs a separate [agreement about shared changes](/docs/concepts/local-and-distributed).

The host owns the client lifetime. The provider owns parameterized queries, row decoding, transactions and migrations. Validate [brands](/docs/references/technologies/typescript#brand-domain-values) when reading rows. Keep blocking work off the browser thread and external waits outside transactions.

## Run ordered migrations

For existing data, first follow [Change stored data safely](/docs/concepts/application-composition#change-stored-data-safely). Account for any earlier `PRAGMA user_version` convention. A missing migration ledger does not imply an empty file.

1. Declare append-only numbered migrations with Effect SQL `Migrator.fromRecord`. Never rewrite an applied migration or patch the ledger to force startup.
2. Serialize competing upgrades. Check that the ledger is a known prefix and the schema matches it. Reject unknown histories.
3. Await `SqliteMigrator.run({ loader: migrations })` on the scoped client. Verify the complete ledger and resulting schema before commit. On failure release resources and block readiness.
4. Test fresh initialization, a seeded upgrade, competing starts, rollback and reopening without replay. Use temporary files and verify data and history through the actual host.

See [Mono's migrations](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/migrations.ts) and [provider tests](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/notes.test.ts).
