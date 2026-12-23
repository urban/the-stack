---
name: Effect
target: Effect 4
role: Describe how work executes, including failures, dependencies, and resources.
principles:
  - id: specifications
    reason: Read the operation's types and schemas without opening its handlers.
  - id: valid-states
    reason: Callers see which failures to handle and which services to supply.
  - id: explicit-behavior
    reason: Scopes determine when resources are released.
  - id: functional-composition
    reason: Combine operations and keep pure decisions separate.
  - id: contracts
    reason: Hosts use Layers to supply the requested services.
  - id: shared-understanding
    reason: Named outcomes make recovery options easier to discuss.
  - id: bounded-work
    reason: Timeouts and concurrency limits bound resource use.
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

Use Effect for operations that need services, typed failure handling or resource cleanup. Leave deterministic rules in plain functions.

## Read the agreement before running it

Read the arguments and all three channels of `Effect<A, E, R>` together. A caller gets an `A` on success, can handle the expected failures in `E` and must supply the services in `R`. Keep each as narrow as the operation allows.

Recover selectively. A missing file might be expected. A programming defect or interruption calls for different handling. A lost reply may leave the outcome unknown.

Use Schema at external boundaries and [Layers](/docs/concepts/application-composition#supply-providers-and-own-their-lifetimes) for host-owned construction. Review [execution policies](/docs/concepts/execution-policies) when a Layer changes, even if every signature stays the same.
