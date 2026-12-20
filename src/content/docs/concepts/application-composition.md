---
title: Application composition
description: Assign capability, transport, state, and resource ownership within one application architecture.
section: Concepts
order: 1
---

Build the application around capability contracts. Domain operations compose pure decisions with Effect services; executable hosts supply implementations. Use the [local notes example](/docs/concepts/local-first-application) for the standard disk layout and dependency graph.

:::Composition{caption="From a contract to a verified capability"}

1. **Define the contract**\
   Name what the capability does, guarantees, and owns.
2. **Compose the behavior**\
   Keep decisions pure and operational dependencies explicit.
3. **Supply implementations**\
   The host selects providers and resource scopes.
4. **Verify the agreement**\
   Exercise behavior through controlled dependencies and real integrations.

:::

## Write the specification first

Give a shared capability a declaration a reviewer can read without opening an implementation. In [Mono's contract module](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/contract.ts), `NotesOperations` describes the application operations. `NotesStore` describes the smaller agreement the storage provider must fulfill. The [operation bodies](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/notes.ts) use those signatures directly.

| Read                               | Ask                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| Arguments and branded schemas      | Which values have already been checked? Which are still drafts?                            |
| `Effect<A, E, R>`                  | What does success mean? Which failures can the caller handle? Which services does it need? |
| Storage and transport declarations | What persists, who sees it, and what can leave through errors, history or telemetry?       |
| Execution policy and examples      | When is the change accepted? Can it run twice? What happens if it stops halfway?           |

Put declarations in a small, safe module beside the operations. Keep provider construction, transport handlers and implementation imports out of it. Use its types in implementations and derive wire types from schemas. Keep examples for ordering, acceptance and recovery beside the responsible tests. A private helper can keep its inferred type. Avoid maintaining another copy of the contract in prose.

## Give each responsibility one owner

| Owner            | Responsibility                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Pure functions   | Deterministic decisions from explicit inputs.                                            |
| Domain operation | Canonical validity, authorization, transaction invariants, and authoritative acceptance. |
| Effect           | I/O, bounded execution, interruption, and resource cleanup.                              |
| State machine    | Coordinated workflow phases, transitions, recovery, and broader deadlines.               |
| Effect UI        | Interaction Model, Messages, update, view, and requested Commands.                       |
| Host             | Caller context, providers, configuration, transport, readiness, and lifetime.            |

A service encapsulates a meaningful operational capability. Keep helpers as functions. Supply time and external facts explicitly. Lower capabilities never import hosts or presentation.

Use typed transitions or a reducer for coordinated backend lifecycles; add a modeling library only when needed. States represent distinctions that change permitted behavior. Hierarchy shares meaningful policy. Simple sequential work stays in Effect.

Effect may retry the same repeat-safe operation within declared failure, delay, attempt, and deadline limits. The workflow model decides subsequent recovery. New invocations must respect broader deadlines and budgets. Reconcile uncertain writes before repetition, and remove displaced control loops when a state model takes ownership. Specify [retry, deadline and partial failure behavior](/docs/concepts/execution-policies) explicitly. For work that must survive a restart, see [Agent workflows](/docs/concepts/agent-workflows).

## Name each domain operation

Give each distinct intent an independently callable, named Effect. Keep its input, success value, typed errors and required services as narrow as the behavior allows. Prefer separate capability methods and internal RPC operations whenever guarantees, requirements or failures differ. A caller listing notes should never need to handle a title validation error. Compose shared validation, auditing and transactions behind those operations.

Use tagged unions for UI messages, state transitions, events and commands that a queue, synchronization protocol or replay log needs to store or transmit. Dispatch commands to the named operations. For example, a replay worker can match a rename command and call `renameNote`. The CLI and server can call that same Effect directly without constructing a command envelope.

## Separate capability and transport contracts

| Contract            | Owns                                                                                         | Evolution policy                                                             |
| ------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Capability          | Product operations, dependencies, outcomes, and behavioral guarantees.                       | Revise with affected callers and providers.                                  |
| Internal Effect RPC | Schema-defined application messages; may expose richer capability than public HTTP.          | Coordinate producer/consumer changes; handle independently updated versions. |
| Public Effect HTTP  | Selected external operations, wire representations, status/error mapping, and documentation. | Version breaking changes and define compatibility/deprecation.               |

Keep capability contracts beside their operations. Export browser-safe RPC declarations from core; extract a contracts package when independently built consumers need that boundary. Keep internal RPC and public HTTP exports distinct.

Derive clients, validation, handler requirements, and API references from transport schemas where Effect supports it. Adapters authenticate callers, establish caller context, translate outcomes, and invoke shared operations. Domain authorization remains in the operation; internal reachability grants no permission by itself. Generated types do not update deployed clients.

Choose the audience for each operation. An internal RPC, a public HTTP endpoint and an agent tool may share an operation while exposing different fields and permissions. Opt in to each exposure and review failure payloads too. For a large API, measure browser imports and cold starts before splitting clients or deferring route loading.

For the browser, review [the interaction and client declarations](/docs/concepts/effect-ui-integration#model-meaningful-transitions) alongside RPC. A rename can reach the server and commit even when the client reports a timeout. Specify what the editor retains and how the user can reconcile that outcome before implementing the transport.

A local CLI can invoke core directly. A remote CLI uses the public HTTP client. HTTP and RPC handlers can share a host; a protocol does not require its own process or deployment.

## Supply providers and own their lifetimes

Effect Layers construct services within a host-chosen scope. Build shared clients once per intended scope. Apply common configuration there and select operation-specific policies such as read retries separately. During adoption, move one end-to-end action behind its contract and bridge legacy callers at the edge. Providing a live dependency at each use hides that choice from the host.

| Scope              | Examples                                            | Release owner                    |
| ------------------ | --------------------------------------------------- | -------------------------------- |
| Application        | Runtime, configuration, telemetry exporter.         | Application startup/shutdown.    |
| Workspace/session  | Open SQLite client or warm model subprocess.        | Workspace/session host.          |
| Request/invocation | Caller context, input, cancellation, trace context. | Transport or command invocation. |
| Operation          | Transaction, file handle, temporary subprocess.     | Operation's Effect scope.        |

Declare acquisition, sharing, cancellation, and completed release. Requests borrow the workspace database; they never close it. Request-lived resources cannot escape into shared services. Complete migrations before admitting operations. Keep model inference and network waits outside short transactions. Await cleanup before replacing an exclusive resource or workspace.

Contract, protocol, and testing exports must remain safe through transitive imports, without database initialization or platform loading. Only host assembly selects live providers. Tests explicitly supply controlled implementations through the same contract; live setup failure stays a failure.

## Preserve authority across interactions

A complete interaction owns its controls, drafts, and local lifecycle behind supported inputs, actions, projections, and outcomes. Hosts place interactions and synchronize other views through authoritative reads. Reuse behavior independently of its editor.

Dispatch does not establish acceptance, and closing an editor does not undo an accepted write. Expose uncertain outcomes and reconciliation. Carry target identity and revision through asynchronous work so a late response cannot mutate a different target or newer draft. Define stream start, consumption bounds, completion/failure behavior, and cleanup in its contract.

Replacing a provider must preserve behavioral guarantees as well as compatible types. A replacement that cannot establish atomicity, repeat safety, or cleanup needs a revised contract and affected-consumer checks. Data migration is a separate obligation.

## Verify the boundary

Test pure rules directly, operations through controlled services, and implementations against shared contract scenarios. Retain real-provider and browser evidence for the guarantees substitutes cannot establish. Enforce supported exports and dependency direction in the project gate. See [Checks and feedback](/docs/concepts/automated-checks).

The [Effect HttpApi discussion](https://www.youtube.com/watch?v=xB3YKYwoqxM&t=528s) informed protocol-derived surfaces. [Backpine's application walkthrough](https://www.youtube.com/watch?v=Q--UzyuNuFY&t=659s) informed shared implementation and host-lifetime examples. The ownership rules here express The Stack's own choices.
