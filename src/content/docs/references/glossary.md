---
title: Glossary
description: Terms used by the Stack responsibility model.
section: References
order: 1
---

| Term                      | Meaning                                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Specification             | Independently readable declarations and examples of what an operation accepts, returns, changes and guarantees.         |
| Branded type              | A type carrying a distinct identity, such as a note ID. Schema checks establish runtime validity.                       |
| Implementation            | Code that fulfills a specification using particular algorithms, services or storage.                                    |
| DurableDeferred           | A named workflow wait that can be completed later with a typed result. A persistent engine can resume it after restart. |
| Capability                | Coherent behavior behind a supported contract with a clear owner. It can begin as a module.                             |
| Contract                  | What a capability does, guarantees, and owns: inputs, outcomes, failures, dependencies, and behavioral obligations.     |
| Interface                 | The supported agreement a caller uses; a TypeScript signature expresses part of it.                                     |
| Transport contract        | Schema-defined RPC or HTTP messages connecting callers to capabilities, with a compatibility policy.                    |
| Authority                 | Ownership of an accepted fact or decision other components rely on. Drafts and projections are separate.                |
| Pure function             | A deterministic decision from explicit inputs, without external side effects.                                           |
| Effect                    | A description of executable work with success, expected failure, and required services.                                 |
| Service                   | A supported operational capability supplied explicitly to callers.                                                      |
| Layer                     | Effect's mechanism for constructing services and supplying dependencies within a chosen scope.                          |
| Adapter                   | Translation between a capability and a provider or transport.                                                           |
| Host / composition root   | Executable boundary that selects providers, establishes readiness, and owns runtime lifetime.                           |
| Scope                     | Ownership and release boundary for application, workspace/session, invocation, or operation resources.                  |
| Model / Message / Command | Effect UI's interaction state, events, and requested operational work.                                                  |
| Query                     | Effect UI's shared read/cache mechanism.                                                                                |
| State machine             | Explicit states, events, and permitted transitions for coordinated behavior; statecharts add hierarchy/parallelism.     |
| Durable workflow          | Persisted work with explicit restart, reconciliation, and execution ownership.                                          |
| Typed failure             | An expected operating outcome callers can handle deliberately.                                                          |
| Defect                    | An unexpected failure such as a programming bug or violated invariant.                                                  |
| Interruption              | Requested termination of running work; completed cleanup is a separate lifecycle fact.                                  |
| Testing implementation    | A controlled implementation of the production contract, used to verify consumers.                                       |
| Quality gate              | The shared command that must pass before a commit or handoff.                                                           |
| Runtime evidence          | Traces, logs, and metrics retrieved to investigate actual execution.                                                    |
| Workspace package         | A package managed in the monorepo. `apps/` identifies executables and `packages/` reusable code.                        |
| Pit of success            | An ordinary development path that helps people and agents preserve the intended guarantees.                             |

For ownership and evolution rules, use [Application composition](/docs/concepts/application-composition). For test selection and runtime evidence, use [Checks and feedback](/docs/concepts/automated-checks).
