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
catalog:
  order: 9
  slugs:
    - maple
  role: Maple Local stores telemetry for a shared human dashboard and structured agent queries.
---

**Local telemetry backend:** use Maple Local with Effect's OTLP exporter. Instrumentation stays in capabilities; the host configures collection, destination, access, and retention. People inspect its dashboard and agents retrieve structured evidence from the same local store. Verify a real operation and expected failure through the [feedback loop](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability).

Use local CLI/query access. Hosted MCP is a separate offering. Local operation and strict offline operation have different settings; review the upstream network behavior. Maple is source-available under the Functional Source License, with each release converting to Apache 2.0 after two years. Keep that licensing distinction explicit.
