---
name: Maple Local
role: Store and inspect local telemetry for people and agents.
principles:
  - id: early-feedback
    reason: Local traces and logs help diagnose a running feature and check the result of a change.
  - id: shared-understanding
    reason: People use the dashboard and agents query structured evidence from the same local store.
  - id: earned-complexity
    reason: One local backend provides collection, storage, viewing, and queries without a cloud account.
resources:
  - label: Maple Local documentation
    href: https://maple.dev/docs/local-mode/
    description: Learn local collection, storage, offline operation, and the dashboard.
  - label: Local CLI and query reference
    href: https://maple.dev/docs/reference/cli/
    description: Retrieve structured traces, logs, and metrics for human or agent investigation.
  - label: Maple licensing and architecture
    href: https://maple.dev/about/
    description: Review the source-available license and distinguish local and hosted capabilities.
related:
  - effect
  - xstate-effect
catalog:
  order: 9
  slugs:
    - maple
  role: Preferred local telemetry backend, with a dashboard for people and structured queries for agents.
---

Maple Local is The Stack's preferred backend for local telemetry. It receives OpenTelemetry data over OTLP/HTTP and stores traces, logs, and metrics on the development machine. People inspect a dashboard; agents retrieve structured evidence through the local CLI or query API. Local use needs no cloud account.

Use Effect's own OTLP exporter and configure the destination at the application host. Keep instrumentation independent of Maple so the backend can change without rewriting domain behavior. Follow the [runtime-evidence guidance](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability) to verify useful collection and retrieval.

## When to use it

**Start here.** Keep an existing local backend when it already provides the evidence and access the project needs.

**Adoption trigger.** Choose Maple when people and agents need one local destination to follow operations, failures, and timing across traces, logs, and metrics.

**Cost to own.** Own export configuration, storage, retention, upgrades, and bounded queries. Demonstrate retrieval from a real operation and an expected failure before claiming the application integration works.

## Local access and operation

Use local queries for agent access. Maple's hosted MCP service is a separate offering; local access does not require it.

Local operation is different from strict offline operation. The bundled dashboard and settings that disable Maple's own telemetry and update checks are described in the [local documentation](https://maple.dev/docs/local-mode/#what-connects-to-the-internet).

Maple is source-available under the Functional Source License; each release converts to Apache 2.0 after two years. Review that license separately from the portability of its telemetry protocol.
