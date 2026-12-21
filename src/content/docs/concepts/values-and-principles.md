---
title: Values and principles
description: Separate specifications from implementations so people can review the system as it changes.
section: Concepts
order: 0
---

The Stack aims for software people and agents can understand, change, and verify. Its conventions create a **pit of success**: the ordinary development path helps preserve the intended guarantees.

| Value             | Consequence                                                     |
| ----------------- | --------------------------------------------------------------- |
| Understandability | Learn a capability through its contract and ownership.          |
| Confidence        | State guarantees and verify them through supported boundaries.  |
| Fast feedback     | Return actionable evidence while a change is still local.       |
| Simplicity        | Give each responsibility one model and one authoritative owner. |

::Anchor{id="specifications"}

## Separate specifications from implementations

When an agent writes a feature, a person should be able to review what will change without tracing every line of code. Start with the **specification**. Read the operation's inputs, success value, expected failures and required services. Then check who may call it, which records it changes, what leaves the system and what a caller may safely do after a failure.

Keep that agreement in [independently readable declarations and examples](/docs/concepts/application-composition#write-the-specification-first). A schema shows a note's current title. The database schema reveals that history retains each previous title. A conflict response can disclose the current title even when the write fails. Each is a decision a reviewer should be able to find.

Ask the agent to show the [before and after](/docs/concepts/automated-checks#review-the-change-with-an-agent) and the checks that establish each promise. Spend implementation review where mistakes are costly or the evidence is incomplete, especially around permissions, data loss, transaction boundaries and replay. An unchanged signature can hide a new retry policy.

[Adam Rankin's account of reviewing Warp changes](https://www.youtube.com/watch?v=Zk8ceP_1vUY&t=520s) informed this emphasis on system boundaries and database schemas.

## Preserve the ability to change

Expect product understanding and providers to evolve. Keep a capability's supported behavior independent of private implementation machinery. Revise contracts deliberately with their callers, providers, and checks. Judge a boundary by a real change: can another interface reuse it, can its provider be replaced, and can the result be verified?

::Anchor{id="contracts"}
::Anchor{id="shared-understanding"}

## Program against contracts and compose implementations

Describe what a capability **does, guarantees, and owns** in product language. Include the inputs, outcomes, dependencies, and relevant ordering, acceptance, cancellation, and cleanup obligations. Types express part of the agreement; behavior completes it.

Callers use that contract. Hosts supply providers. Share operation names and correlated evidence so people and agents can follow the same execution when diagnosing a failure.

::Anchor{id="functional-composition"}
::Anchor{id="deep-modules"}

## Compose deep capabilities

Keep deterministic decisions as plain functions. Put coherent operational behavior behind Effect services with small semantic APIs. Hide substantial implementation detail, following the deep-module idea in John Ousterhout's _A Philosophy of Software Design_.

Reuse domain behavior across UI, RPC handlers, and CLI commands. Reuse complete interactions through supported inputs and outcomes, keeping private controllers and event sequences encapsulated.

::Anchor{id="explicit-behavior"}
::Anchor{id="bounded-work"}

## Give behavior and resources clear owners

The [architecture](/docs/concepts/application-composition) assigns decisions, state, providers, and resource lifetimes. Each policy has one owner at its declared scope. Bound concurrency, queues, payloads, deadlines, and retries. Distinguish a requested change from accepted state, and requested cancellation from completed cleanup.

::Anchor{id="valid-states"}

## Make illegal states unrepresentable

Use [branded domain types](/docs/references/technologies/typescript#brand-domain-values) for identities and validated values. Express valid alternatives with precise types and explicit transitions. Decode untrusted data with Schema. Check that accepted values survive encoding, storage and decoding unchanged. A reviewed title that changes on disk breaks the agreement even if both values pass validation. Preserve expected failure, defect, interruption, and uncertain write outcomes as distinct facts. Valid data shapes alone do not establish permission or transaction correctness.

::Anchor{id="early-feedback"}
::Anchor{id="trustworthy-system"}

## Build discipline into the feedback loop

Use types for incompatible contracts, import checks for forbidden dependencies, tests for behavior, and traces for executed work. Give people and agents access to the same runtime evidence. Verify that a check rejects a representative mistake and accepts its correction.

Run focused checks during development and the full gate before commits and handoffs. Review remains necessary for requirements and guarantees that automated checks cannot establish. Reduce feature scope before weakening correctness.

::Anchor{id="earned-complexity"}

## Make complexity earn its place

Use the Effect ecosystem first. Start with cohesive core modules; extract packages for actual ownership, dependencies, reuse, or verification. Add process boundaries for execution or isolation needs. Size alone does not determine the split.

Evolve through runnable slices that preserve behavior and data. Remove obsolete exports, wiring, flags, and instructions when a new owner takes over. Keep one current convention in the code and guidance. Add dependencies only for a demonstrated gap and account for their configuration, upgrade, and debugging costs.
