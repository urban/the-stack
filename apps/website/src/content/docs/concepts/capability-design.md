---
title: Capability design in practice
description: Design a reservation capability with clear contracts, reusable behavior and interactions, and focused verification.
section: Concepts
order: 3
---

A capability brings coherent behavior behind a supported contract. Its boundary should let people and agents understand what it does, what it guarantees, and what it owns without reconstructing unrelated internals.

Consider an application where customers and staff manage reservations. A customer edits a reservation in an account page, staff use an editor in a scheduling view, and an administrative tool makes changes without a graphical interface. This illustrative design applies the [application composition](/docs/concepts/application-composition/) model to those uses.

## Start with the behavior callers need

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

These are two useful forms of reuse: behavior usable across interfaces, and a complete interaction usable in different application contexts. Sharing only fields and buttons would leave each screen responsible for the editing workflow. Use a state machine when the editor’s ordering and recovery need one; a simpler function or reducer can be sufficient.

## Choose package boundaries deliberately

A cohesive reservation package can expose independently safe contract, live, and testing entries. Contract and testing imports must remain safe through their transitive dependencies, without initializing a database client or loading a native implementation.

Separate packages are useful when ownership, reuse, dependency enforcement, or verification needs justify them. The operation and editor can also use existing domain and client packages where those provide coherent ownership. The responsibility model does not require a particular package layout, separate publication, or separate deployment.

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

A shared contract change requires affected-consumer checks. Use focused tasks during iteration and run the complete `pnpm check` before commits or handoffs. See [automated checks and feedback](/docs/concepts/automated-checks/) for selection, filtering, caching, and enforcement.

## Judge the design by its use

Can a caller use the reservation operation without reading storage internals? Can the two screens embed the editor without coordinating its private controller? Can a provider change stay behind the supported contract? Can a rule change reach appropriate confidence through focused checks while retaining the required integration evidence?

Use those questions to evaluate the boundary. Account for the effort to understand, implement, diagnose, review, and maintain behavior. Package count, smaller files, passing tests, cache hits, and lower runtime alone do not establish that the design supports trustworthy development.
