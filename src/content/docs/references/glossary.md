---
title: Glossary
description: The terms used to describe an operation, its owner and its outcome.
section: References
order: 1
---

## Describing behavior

| Term           | Meaning                                                                             |
| -------------- | ----------------------------------------------------------------------------------- |
| Capability     | Something the application can do, such as search a collection.                      |
| Contract       | The behavior a caller can rely on, including failures and side effects.             |
| Specification  | The declarations and examples that describe a contract.                             |
| Implementation | Code that fulfills the contract.                                                    |
| Branded type   | A distinct type for a value such as a document ID or a duration.                    |
| Pure function  | A calculation that depends only on its inputs and has no side effects.              |
| Effect         | A description of work with a success type, expected failures and required services. |
| Typed failure  | An expected problem a caller can handle. A defect signals an unexpected problem.    |

## Running the work

| Term               | Meaning                                                                     |
| ------------------ | --------------------------------------------------------------------------- |
| Host               | The program that selects providers, starts services and releases resources. |
| Service            | An operational capability supplied to a caller. A provider implements it.   |
| Layer              | Effect's way to construct services and supply their dependencies.           |
| Scope              | The lifetime in which a resource is available and someone owns its cleanup. |
| Adapter            | Code that translates between a capability and a provider or protocol.       |
| Transport contract | The messages that cross a process boundary and how they can change.         |
| State machine      | A model of which actions each state permits and what happens next.          |
| Interruption       | A request to stop work. Cleanup may still be running.                       |

## Sharing a result

| Term                 | Meaning                                                                        |
| -------------------- | ------------------------------------------------------------------------------ |
| Durability           | Which accepted changes survive a restart.                                      |
| Availability         | Which actions can finish when a dependency is unreachable.                     |
| Coordination         | How participants agree on decisions they cannot make independently.            |
| Authority            | The participant or rule that determines which changes count.                   |
| Acknowledgment       | A reply confirming a specific fact, such as receipt or completion.             |
| Receipt              | A stored record of the outcome for a particular request.                       |
| Reconciliation       | Checking what actually happened before deciding whether to try again.          |
| Idempotent operation | Repeating the same request has the same intended effect as performing it once. |
| Durable workflow     | Work whose progress and recovery survive a process restart.                    |

See [Application composition](/docs/concepts/application-composition) for ownership and [Local and distributed work](/docs/concepts/local-and-distributed) for agreement between participants.
