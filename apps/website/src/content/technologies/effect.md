---
name: Effect
target: Effect 4
role: Describe how work executes, including failures, dependencies, and resources.
principles:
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
  - xstate
  - xstate-effect
  - effect-atom
  - effect-vitest
  - maple
catalog:
  order: 2
  slugs:
    - effect
    - effect-atom
  role: Effect executes operations and constructs capabilities; Effect Atom exposes reactive values, read caches, and projections.
---

Effect programs expose success values, expected failures, and context requirements. Schema validates boundaries; Services and Layers expose dependencies and resources. Distinguish operating failures from defects and define recovery policies. Give retries, timeouts, concurrency, and queues explicit limits. Effect UI runs frontend Commands through Effect. If a backend lifecycle uses XState, XState owns coordination while Effect executes the invoked operations.

Effect may retry the same safe semantic operation within its declared attempt and deadline budget. Report a typed outcome when the operation ends. When an XState chart coordinates a backend workflow, it owns subsequent recovery or a new invocation. Local attempts must not reset a broader deadline. Preserve expected failure, defect, interruption, and uncertain write outcomes as distinct facts.

<p class="note">Effect 4 is an API generation, not a version ceiling or release-channel guarantee. Resolve the latest stable release and matching docs. V4 services use Context.Service; migrate older examples. Check module stability tags: a stable package can contain experimental APIs. Typed errors do not eliminate defects.</p>

## When to use it

**Start here.** Keep deterministic decisions as plain functions. Use Effect for operational execution, service contracts for coherent capabilities, and Layers for provider assembly at the host.

**Adoption trigger.** Required for every Stack project. Use it to describe executable workflows, typed failures, dependencies, concurrency, and resource lifetimes.

**Cost to own.** Own the execution model, provider wiring, and resource scopes. Apply The Stack’s required Effect quality baseline to source and tests.

## Capability boundaries

Use service contracts for coherent operational dependencies, keeping deterministic rules as plain functions. Workflows compose those contracts; the application host selects concrete providers and owns runtime assembly. Live and testing implementations use the same supported contract with explicit selection and independently safe imports.

Describe acceptance, uncertain outcomes, interruption, and completed cleanup where callers need those distinctions. Interrupting work does not establish that an external write was undone. Resource replacement must respect acknowledged release. See [application composition](/docs/concepts/application-composition) for ownership and [automated checks](/docs/concepts/automated-checks) for the integration evidence these guarantees need.

The [reservation design example](/docs/concepts/capability-design) shows a domain operation composing pure rules with a storage service contract, shared by graphical and administrative callers. Its host can replace the storage provider while preserving the operation's supported behavior and verifying the new integration.

## Observe executed work

Effect provides tracing, structured logging, and metrics. Configure export and a local destination at the host, then verify that people and agents can retrieve useful evidence. Installing the library alone does not establish observability. Use [runtime evidence](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability) to inspect operations, failures, and timing alongside the capability's checks.

Use Effect's own OTLP exporter with [Maple Local](/docs/references/technologies/maple), the preferred local telemetry backend. Keep the destination configurable at the host.
