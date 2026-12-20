---
name: Effect
target: Effect 4
role: Describe how work executes, including failures, dependencies, and resources.
principles:
  - id: specifications
    reason: Operation types, Schema declarations and tool definitions can be read independently of handlers and providers.
  - id: valid-states
    reason: Typed failure and context channels make more than the happy path visible.
  - id: explicit-behavior
    reason: Resource lifetimes and execution requirements are part of the program rather than hidden conventions.
  - id: functional-composition
    reason: Compose descriptions of work while keeping pure decisions separate from side effects.
  - id: contracts
    reason: Workflows request service contracts while host-owned Layers select their concrete implementations.
  - id: shared-understanding
    reason: Explicit outcomes identify failure and recovery paths to discuss with product stakeholders.
  - id: bounded-work
    reason: Execution needs deliberate limits and observable outcomes when capacity is exhausted.
resources:
  - label: Effect 4 documentation
    href: https://effect.website/docs/v4/
    description: Use the selected stable major’s services, Schema, resources, and concurrency APIs.
  - label: Effect source and packages
    href: https://github.com/Effect-TS/effect/tree/main
    description: Check the target-version APIs and package documentation.
  - label: Effect 4 migration guide
    href: https://github.com/Effect-TS/effect/blob/main/MIGRATION.md
    description: Check API and package changes when moving from Effect 3.
related:
  - effect-ui
  - sqlite
  - state-machines
  - maple
catalog:
  order: 2
  slugs:
    - effect
  role: Effect executes operations with explicit failures, dependencies, concurrency, and resource scopes.
---

**Required:** Effect for executable operations, coherent service dependencies, typed failures, concurrency, and resource lifetimes. Keep deterministic rules as plain functions. Use Schema at external boundaries and Layers for host-owned construction.

Distinguish expected failures, defects, interruption, and uncertain write outcomes. Bound attempts, deadlines, concurrency, queues, and payloads. The workflow model owns recovery after an operation ends; local retries must respect broader budgets.

Use the [composition rules](/docs/concepts/application-composition) for capability/transport contracts and resource ownership. Use Effect's native backend tracing and OTLP export with [Maple Local](/docs/references/technologies/maple). Verify useful retrieval through the [feedback loop](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability).

## Read the agreement before running it

Review arguments and all three channels of `Effect<A, E, R>` together. Keep success, expected failure and service requirements narrow. Use tagged errors and recover selectively. Preserve the remaining failures for the caller. Use Schema for errors crossing a process boundary and keep private provider details out of the encoded payload.

Review [execution policies](/docs/concepts/execution-policies) when changing Layers, even when every signature stays the same. For [agent workflows](/docs/concepts/agent-workflows), declare the workflow, tools and decision schema separately from the handlers. Use Effect Cluster when the host needs persisted coordination. Ordinary Notes operations run directly in Effect.
