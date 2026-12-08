---
title: Application composition
description: Define contracts, compose capability behavior, and select implementations at the application boundary.
section: Concepts
order: 2
---

Build from capability contracts. A capability encapsulates coherent behavior; its contract explains what it does, guarantees, and owns. Workflows use those agreements, and the application host connects their implementations. This gives people and agents a consistent route from a product requirement to a verifiable change.

:::Composition{caption="From a contract to a verified capability"}

1. **Define the contract**\
   Name what the capability does, guarantees, and owns.
2. **Compose the behavior**\
   Keep decisions pure; use Effect service contracts for operational work.
3. **Supply implementations**\
   The host selects providers and owns runtime lifetime.
4. **Verify the agreement**\
   Exercise supported behavior with controlled dependencies and real integrations.

Change an implementation behind the contract. Change the contract deliberately with its consumers.

:::

## Define the agreement first

Start with a real caller and an outcome the product needs. Establish the supported behavior before wiring a database, SDK, transport, or UI to it. Refine the agreement as the feature is understood and keep its callers aligned.

| Question                | What callers need to know                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| What does it do?        | Operations, inputs, outputs, and required capabilities in product language.                  |
| What does it guarantee? | Expected failures, validity, ordering, acceptance, cancellation, and cleanup where relevant. |
| What does it own?       | Authoritative decisions, state, identities, revisions, and resource lifetimes.               |

An interface is the whole agreement, including behavior and usage obligations. A TypeScript signature expresses part of it. Keep vendor types and private event sequences inside implementations when callers do not need them. A small API must preserve the distinctions needed for correct use.

For example, a reservation operation accepts a requested change and returns an accepted reservation, a known rejection, or an outcome requiring reconciliation. Callers use that agreement without coordinating private storage steps.

## Give each responsibility one model

Effect executes operations and domain modules enforce validity. Effect UI owns frontend interaction state and rendering. A backend workflow can use XState when coordination across operations warrants its own model.

| Owner                      | Responsibility                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| Effect UI                  | Local state, rendering, user intents, and the Commands the interaction requests.           |
| XState (optional, backend) | Workflow phases, coordination, recovery, and broader deadlines.                            |
| Effect                     | I/O, bounded operation retries and deadlines, physical interruption, and resource cleanup. |
| Domain modules             | Canonical validation, authorization, and transaction invariants.                           |
| Composition root           | Concrete providers, configuration, shared dependencies, and runtime ownership.             |

Keep deterministic decisions as plain functions with explicit inputs and immutable results. Supply time and external facts as values. Decode external messages through schema-based protocols and adapters.

Simple operations need no machine. Consider an XState statechart when backend behavior coordinates events over a lifecycle. Workflow machines use hierarchy to share meaningful lifecycle behavior or policy; an empty parent adds no value. Use states for behavior-changing distinctions, rather than every asynchronous step.

Effect may retry the same safe operation within its declared attempt limit and overall deadline. Its contract specifies eligible failures, delay policy, cancellation, and repeat safety. When a backend statechart owns the workflow, it decides whether to request repair, start another invocation, or stop after that invocation ends. A new invocation must not silently reset a broader workflow deadline or multiply its retry budget. An uncertain write outcome requires reconciliation before repetition.

Each decision has one authoritative implementation. When moving backend workflow control into a chart, remove the displaced loops and flags. The frontend submits intents through the capability contract and presents its outcomes. See [Effect UI integration](/docs/concepts/react-integration) for feature identity, transitions, and lifetime.

Keep deterministic helpers as functions within the capability. A service represents a meaningful operational boundary. Using Effect and XState together does not require their experimental bridge; select that integration only with compatible releases and demonstrated lifecycle evidence.

## Separate contracts from provider selection

A workflow requests a reservation storage service. A concrete implementation knows the database and its transaction mechanism. Effect Layers construct implementations and provide dependencies; the host chooses the live provider and owns application startup and shutdown.

Contract and testing entries must be importable without initializing a database client, loading native code, or selecting a live provider. Safe exports require safe transitive imports. Keep runtime execution at the owning entry point.

Tests supply controlled implementations through the same contract. Provider selection is explicit, and a production setup failure remains a failure rather than silently switching to fixtures. An implementation replacement must preserve behavioral guarantees as well as compatible types.

## Compose behavior and complete interactions

**Behavior composition** builds workflows from capabilities. A reservation operation combines pure rules and a storage contract. An administrative tool and a graphical editor can use that operation without changing its domain behavior. Lower capabilities remain independent of higher workflows and presentation.

**Interaction composition** reuses a complete interaction. A reservation editor owns its controls, draft, local lifecycle, and event handling. Its supported inputs, actions, projections, and outcomes let different screens embed it without coordinating private actors. Basic buttons and fields remain a separate presentation foundation.

**Runtime composition** belongs to the host. It selects providers, connects transport, places interactions, and owns their integration lifetime. Other views consume supported outcomes and authoritative reads; they do not import a neighboring feature’s private controller.

## Derive connected surfaces from the protocol

For an API, declare payloads, success, expected failures, and applicable requirements in a schema-based protocol. Derive typed clients, handler requirements, runtime decoding, and API references from that definition where the tools support it. A changed agreement should reach both producer and consumer checks.

Keep the application capability usable independently of its transport. An HTTP adapter and an agent tool can call the same operation while owning their distinct authentication, encoding, and presentation concerns. Map internal data deliberately into the public protocol.

Generated surfaces reduce duplicated declarations; they do not establish business correctness or update already deployed clients. Validate domain rules inside their owning operation and plan compatibility when consumers can run older contracts.

## Preserve authority and operational truth

The editor owns drafts and pending presentation. The domain operation owns valid changes and authoritative acceptance. The host owns synchronization with other views. Each authoritative fact, decision, and resource has one owner.

Dispatch does not establish acceptance. Cancelling an interaction does not undo an accepted write. Expose uncertain outcomes and support reconciliation. Associate results with their target and revision so an old response cannot mutate a new target.

Resource contracts distinguish requesting interruption from completed cleanup. Wait for acknowledged release before replacing an exclusive resource. For a stream, define when work starts, its consumption bounds, failure and completion behavior, and cleanup ownership. An element schema alone cannot express all those guarantees.

## Make the boundary verifiable

Design verification alongside ownership. Test pure rules directly, test workflows through their service contracts, compare substitutable implementations with shared behavioral scenarios, and retain real-provider and browser checks for the promises that depend on them. A shared contract change requires affected-consumer checks.

Keep the product in a pnpm monorepo. A cohesive capability can expose contract, live, and testing entries from one package; create another package when ownership, reuse, enforceable dependencies, or verification needs justify it. Use Effect UI for the frontend. Folder layout and provider choices follow product needs while preserving these responsibility and dependency rules.

Enforce safe public imports, dependency direction, and host-owned provider selection in the project gate. The [reservation example](/docs/concepts/capability-design) shows a provider change through the same contract; [automated checks](/docs/concepts/automated-checks) explains the evidence those boundaries need.

## Influence

The [Effect HttpApi discussion](https://www.youtube.com/watch?v=xB3YKYwoqxM&t=528s) and its [protocol-first example](https://effect.website/blog/module-of-the-week/http-api) informed this treatment of declarations, implementations, and derived surfaces. The responsibility model and application guidance here express The Stack’s own design choices.
