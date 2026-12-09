---
name: SQLite through Effect SQL
role: Persist local application data behind Effect service contracts.
principles:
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

The host chooses the path, scopes the client, and completes migrations before accepting operations. Keep transactions short and blocking database work out of the browser event loop. Verify migration failure, rollback, reopen persistence, contention, and cleanup with temporary file-backed databases.

Local storage alone does not establish cross-device synchronization. SQL modules carry upstream unstable designations; verify the selected adapter's APIs, peers, and runtime requirements. Runnable examples and pins belong in the forthcoming [reference implementation](/docs/concepts/local-first-application#reference-readiness).
