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
  role: SQLite through Effect SQL is the default for local persistence; hosts own database lifetime and migrations.
---

**Default for local persistence:** SQLite through Effect SQL. Use the Node adapter in the local server/CLI; the browser consumes RPC. The provider owns migrations, parameterized queries, row decoding, transactions, and storage guarantees. Core operations own validity and acceptance.

Inspect the schema and retention of every affected table during review. Decode stored rows through the domain schemas, including their [brands](/docs/references/technologies/typescript#brand-domain-values). In Notes, history retains the title even after a later rename.

The host chooses the path, scopes the client, and completes migrations before accepting operations. Keep transactions short and blocking database work out of the browser event loop. Verify migration failure, rollback, reopen persistence, contention, and cleanup with temporary file-backed databases.

## Run ordered migrations

Use Effect SQL Migrator for every SQLite schema. In `packages/db-sqlite/src/migrations.ts`, use `Migrator` from `effect/sql` and export `migrations` with `Migrator.fromRecord`. Map ordered keys such as `001_notes` and `002_event_history` to schema Effects. Append higher numbered migrations. Never edit, renumber or remove applied entries.

In the provider Layer, use `SqliteMigrator` from `@effect/sql-sqlite-node`. Await `SqliteMigrator.run({ loader: migrations })` on the scoped client before exposing the store to any host. On failure release resources and block CLI operations and server readiness. Let the migrator maintain `effect_sql_migrations`. Do not substitute startup DDL or a custom `PRAGMA user_version` loop.

In [Mono's Notes provider](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/notes.ts), reserve the writer before inspecting the database. Accept an empty file or a contiguous prefix of known migration IDs and names with readable Notes columns and the expected history index when applicable. Reject nonzero `user_version` and unknown histories. In the same transaction, verify the complete ledger and expected schema after running migrations. This catches a failed ledger insert even when the migrator treats it as a competing upgrade. Never edit the ledger to force readiness.

Test against temporary files. Initialize a fresh database, then separately open an earlier schema with recorded migrations and seeded data. Check that only pending migrations run, existing data and history survive and reopening replays nothing. Force a migration failure and verify the host cannot serve work.

For existing databases, inventory the schema and migration history, including any `PRAGMA user_version` convention. Plan how to reconcile each supported prior state with the numbered migrations. Require explicit approval for the data migration, a verified backup and a tested restore path. Rehearse on a disposable copy before rollout. Stop on an unknown state. Never assume a missing Effect ledger means an empty database.

Local storage alone does not establish cross-device synchronization. SQL modules carry upstream unstable designations; verify the selected adapter's APIs, peers, and runtime requirements. Compare [Mono's numbered migrations](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/migrations.ts) with its [SQLite tests](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/notes.test.ts).
