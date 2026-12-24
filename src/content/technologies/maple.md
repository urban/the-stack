---
name: Maple Local
role: Store and inspect local telemetry for people and agents.
resources:
  - label: Maple Local documentation
    href: https://maple.dev/docs/local-mode/
  - label: Local CLI and query reference
    href: https://maple.dev/docs/reference/cli/
  - label: Maple licensing and architecture
    href: https://maple.dev/about/
catalog:
  order: 9
  slugs:
    - maple
  role: Maple Local stores telemetry for a shared human dashboard and structured agent queries.
---

For applications with backend operations, install Maple Local for development and CI. This includes a CLI that writes to a database. A pure calculation needs no trace store. Keep production telemetry decisions separate.

## Verify the trace

1. Start an isolated store on loopback with `MAPLE_TELEMETRY=off maple start --offline --in-memory --host 127.0.0.1 --port 14318`. Choose an unused port. In the query shell, set `MAPLE_TELEMETRY=off` and `MAPLE_LOCAL_URL=http://127.0.0.1:14318` for that port. Point the host's OTLP trace exporter at `$MAPLE_LOCAL_URL/v1/traces`.
2. Exercise a successful operation and an expected failure with disposable data. Propagate trace context from the operation to its providers. The host owns export and flushing at shutdown. Capture the raw OTLP payload in a separate export test.
3. Find both operations with `maple traces --local --service SERVICE --span-name OPERATION`. Retrieve each tree with `maple trace --local TRACE_ID`. Match the trace IDs, parent span IDs, child operations and statuses. Check the raw payload and stored results for sensitive test values.
4. Report the operation, trace IDs, expected and observed outcomes and disclosure checks. Keep raw payloads private. Stop the store and remove disposable data even after failure.

Automate [both checks](/docs/concepts/automated-checks#require-evidence-for-the-changed-action) with bounded waits. A successful HTTP response alone cannot prove a trace is searchable. Hosted MCP is separate. Review the license before distributing Maple.
