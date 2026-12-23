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

Choose Maple Local when people and agents need to inspect the same development traces. The dashboard and structured queries share a store. Skip the exporter when a local result explains the failure.

Verify [retrieval separately from export](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability). Check network settings for offline use. Hosted MCP is separate. Review the license before distributing Maple.

The host owns OTLP export and flushing at shutdown. Capture a payload locally, then retrieve a successful operation and an expected failure from the store.
