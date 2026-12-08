---
title: Capability design in practice
description: Reuse a reservation capability across interfaces and replace its provider while preserving the supported contract.
section: Concepts
order: 3
---

A capability brings coherent behavior behind a supported contract. Its boundary should let people and agents understand what it does, what it guarantees, and what it owns without reconstructing unrelated internals.

Consider an application where customers and staff manage reservations. A customer edits a reservation in an account page, staff use an editor in a scheduling view, and an administrative tool makes changes without a graphical interface. This illustrative design applies the [application composition](/docs/concepts/application-composition) model to those uses.

## Define the behavior before its implementation

Changing a reservation is a domain operation. It checks whether a requested change is valid and establishes whether that change was accepted. It can serve a customer editor, a staff editor, or an administrative caller through the same supported contract.

Keep deterministic reservation rules as plain functions. The operation composes those rules with a storage service, without selecting a database, transport, or UI. Callers ask for a meaningful outcome rather than coordinating a sequence of storage steps themselves.

## Describe the contract

The contract for this example answers three questions:

| Question   | Reservation change contract                                                                                                                                                                                                      |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Does       | Accepts a reservation identity, expected revision, requested change, and operation identity. Returns an accepted reservation and revision, a known rejection, or an outcome requiring reconciliation.                            |
| Guarantees | Validates domain rules; rejects conflicting revisions; identifies accepted changes; supports reconciliation by operation identity when acknowledgment is lost. Reusing an operation identity cannot apply the same change twice. |
| Owns       | Domain validity and authoritative acceptance of the change. The storage implementation must uphold atomic revision and operation-identity guarantees.                                                                            |

These guarantees are choices for this example. A capability’s actual guarantees must match what its implementations can establish. A simple read or pure transformation may need a much smaller contract.

Request acceptance and presentation have different meanings. Closing an editor while a write is in flight does not establish that the write was rolled back. A lost acknowledgment requires reconciliation. Results remain associated with their reservation, revision, and operation identity; a late response for reservation A cannot overwrite a draft for reservation B.

## Give each responsibility an owner

::::::::ReservationDiagram{caption="One reservation operation, three callers"}

:::::::ReservationPart{part="host"}

:::ReservationPart{part="host-label"}
**Application host**\
Places interactions, supplies providers, and owns integration lifetime.
:::

::::::ReservationPart{part="callers"}

:::::ReservationPart{part="branch"}

::::ReservationPart{part="screens"}
:::ReservationPart{part="node"}
Customer screen
:::

:::ReservationPart{part="node"}
Staff screen
:::
::::

:::ReservationConnector
Each embeds its own instance
:::

:::ReservationPart{part="node"}
**Reservation editor**\
Controls, draft, and local workflow
:::

:::ReservationConnector
Calls the operation
:::

:::::

:::::ReservationPart{part="branch"}

:::ReservationPart{part="node"}
**Admin tool**\
Uses behavior without an editor
:::

:::ReservationConnector{direct="true"}
Calls the operation directly
:::

:::::

::::::

:::ReservationPart{part="operation"}
**Reservation operation**\
Owns valid changes and authoritative acceptance
:::

:::ReservationConnector
Requires the storage service contract
:::

:::ReservationPart{part="node"}
**Storage provider**\
Implements that contract; selected and supplied by the host
:::

:::::::

:::ReservationPart{part="legend"}
Arrows show use through supported contracts. Each editor owns its own draft and workflow; all callers use the same domain operation. These are responsibilities, not prescribed packages.
:::

::::::::

| Responsibility                                                                                   | Owner                                                                                  |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Valid changes and authoritative acceptance                                                       | The reservation domain operation, using storage guarantees through a service contract. |
| Drafts, pending presentation, and local interaction lifetime                                     | The reservation editor.                                                                |
| Concrete providers, transport, runtime lifetime, placement, and synchronization with other views | The application host.                                                                  |
| Basic buttons and fields                                                                         | The shared presentation foundation.                                                    |

Other views consume supported outcomes and authoritative reads. They can hold projections of reservation data without becoming competing authorities or importing the editor’s private controller.

The host supplies the live storage implementation. Tests supply a controlled implementation through the same service contract. Provider selection is explicit; live setup failure must not silently select fixtures.

## Reuse behavior and complete interactions

The administrative caller uses the reservation operation directly. It needs the domain contract and its required services, without adopting an editor or learning its local workflow.

The customer and staff screens can embed a complete reservation editor. The host supplies the reservation and supported change operation. The editor exposes meaningful actions such as submit and dismiss, a projection of its draft and pending state, and accepted, rejected, or uncertain outcomes. Its controls, local event handling, and any private actors remain encapsulated.

The same domain behavior serves all three callers. The two graphical screens also share the complete editing interaction. Keep deterministic draft transformations as functions; use an Effect UI Model and typed Messages to coordinate submit, waiting for acceptance, dismissal, and reconciliation. A pure update requests a Command, which executes the Effect operation. The editor observes domain outcomes through the contract rather than becoming another owner of reservation validity.

## Replace a provider through the same contract

Suppose the first release stores reservations locally, and a later release moves storage to a remote provider. Keep the operation’s storage contract and its callers stable while changing the provider selected by the host.

| Part                                        | What changes                                                                                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Storage implementation                      | Implement atomic revision checks, operation deduplication, and reconciliation using the new provider. Map provider-specific failures to the supported agreement. |
| Host assembly                               | Supply the new storage Layer, configuration, and resource scope.                                                                                                 |
| Domain operation                            | Continue composing pure rules with the same storage contract.                                                                                                    |
| Customer, staff, and administrative callers | Continue using the same reservation operation and outcomes.                                                                                                      |
| Verification                                | Run shared contract scenarios and real integration checks against the new provider, then check consumers and host wiring.                                        |

A provider that cannot establish the required atomicity or reconciliation does not satisfy the contract, even if its methods have compatible types. Resolve that limitation in the implementation or explicitly revise the guarantee and its affected consumers. Moving existing data is a separate migration obligation.

The replacement succeeds when callers retain their supported behavior and the new integration establishes the same guarantees. More indirection alone would not establish that result.

## Keep the capability cohesive

Use existing domain and client packages when they provide coherent ownership. A reservation capability can expose contract, live, and testing entries from one package. Keep contract and testing imports safe through their transitive dependencies, without initializing a database client or loading a native implementation.

Create another package when ownership, reuse, enforceable dependencies, or verification requires it. The same responsibility model applies within a module, across workspace packages, and behind a transport adapter.

## Design evidence for the guarantees

Assign focused verification alongside each responsibility. One package can own several tasks:

| Evidence                                | What it establishes                                                                                                     |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Pure rule tests                         | Accepted and rejected reservation changes.                                                                              |
| Operation tests with controlled storage | Consumer handling of conflicts, failures, lost acknowledgments, and completion order.                                   |
| Editor tests                            | Draft handling, pending presentation, dismissal, and rejection of results for an old target.                            |
| Import-boundary checks                  | Contract and testing entries remain safe; ordinary consumers cannot reach private controllers or select live providers. |
| Real storage integration                | Atomic revision checks, operation deduplication, and reconciliation against the actual provider.                        |
| Browser checks                          | The editor’s real interaction, navigation, focus, and synchronization in its host screens.                              |

A controlled implementation should model the contract faithfully, including a write accepted before interruption. It cannot prove the real provider’s transaction behavior. Shared contract scenarios can compare live and testing implementations; real integration evidence establishes guarantees the substitute cannot prove.

A shared contract change requires affected-consumer checks. Use focused tasks during iteration and run the complete `pnpm check` before commits or handoffs. See [automated checks and feedback](/docs/concepts/automated-checks) for selection, filtering, caching, and enforcement.

## Review the completed slice

Can a caller use the reservation operation without reading storage internals? Can the two screens embed the editor without coordinating its private controller? Can a provider change stay behind the supported contract? Can a rule change reach appropriate confidence through focused checks while retaining the required integration evidence?

Use those questions to evaluate the boundary. Account for the effort to understand, implement, diagnose, review, and maintain behavior. Package count, smaller files, passing tests, cache hits, and lower runtime alone do not establish that the design supports trustworthy development.

### Compare at the same confidence checkpoint

Before claiming an improvement, choose a representative change and define the evidence needed to accept it. For example, change a reservation rule and check the operation, both editors, and the administrative caller. Compare the existing design and the candidate with the same requirement and equivalent confidence in the result.

Record the following for each design:

- **Time to confidence.** Measure from starting the change to satisfying the agreed checkpoint. Include setup, diagnosis, corrections, review, and required manual or integration evidence. Separate cold and warm runs; report sample counts, the median, and a defined slower case such as the 90th percentile when the sample supports it.
- **Coverage and saved work.** Record selected, executed, and reused tasks, affected consumers covered, and why omitted work was unrelated. A faster command is useful only if the remaining evidence still supports the guarantees.
- **Understanding and maintenance.** Record files and ownership boundaries crossed, review corrections, duplicated policy, test setup burden, regressions, and relevant runtime or bundle costs. Account for the initial extraction and ongoing contract, provider, fixture, and task-configuration work.
- **Reuse and replacement.** Exercise the operation without a UI, embed the same editor in a second host, and replace a provider while preserving the supported contract. These establish bounded reuse and replacement for this example.

Choose targets after collecting a baseline. This reservation design is illustrative; it does not report measured speedups or demonstrate a shipped reusable component.

Continue with [a transcription tool in a monorepo](/docs/concepts/transcription-monorepo) to see how the same responsibility model shapes workspace packages, import rules, and a Python subprocess boundary.
