---
title: Values and principles
description: Preserve the ability to change through explicit contracts, composition, ownership, and executable feedback.
section: Concepts
order: 0
---

The Stack has a deliberate way to build applications with agents. Its goal is software that remains understandable and safe to change as we learn about the product. The architecture, examples, and checks should make that way the easiest path to follow: a **pit of success**.

| Value             | What it means in practice                                                         |
| ----------------- | --------------------------------------------------------------------------------- |
| Understandability | Learn a capability through its contract, ownership, and rationale.                |
| Confidence        | State guarantees explicitly and verify them through the supported boundary.       |
| Fast feedback     | Give people and agents actionable evidence while the change is still local.       |
| Simplicity        | Use one coherent model for each responsibility and keep unrelated detail private. |

## Preserve the ability to change

Expect requirements, providers, and product understanding to evolve. Design around coherent capabilities so an implementation can change without forcing callers to learn new machinery. When the supported behavior changes, make that contract change explicit and verify its consumers.

Judge architecture by a real change: can someone understand one capability, reuse it in another workflow, replace its provider, and verify the result? More interfaces, smaller files, or additional packages do not establish those outcomes.

<span id="contracts"></span>
<span id="shared-understanding"></span>

## Program against contracts and compose implementations

Define what a capability **does, guarantees, and owns** before connecting its implementation. Use product language for inputs, outcomes, dependencies, and expected failures. Include ordering, acceptance, cancellation, and cleanup when callers depend on them. A contract includes behavior as well as types.

Workflows depend on those contracts. The application host selects concrete providers and owns runtime assembly. Keep private controllers, vendor objects, and platform setup behind that boundary. People and agents should be able to use a capability without reconstructing its implementation.

Share evidence as well as names. Correlated traces and logs let people and agents follow the same operation from a visible symptom to the work that produced it.

<span id="functional-composition"></span>
<span id="deep-modules"></span>

## Compose deep capabilities

Keep deterministic decisions as plain functions. Use Effect services for coherent operational capabilities, and compose workflows through their supported contracts. Hide substantial machinery behind a small semantic API, following John Ousterhout’s deep-module idea in _A Philosophy of Software Design_.

Reuse behavior independently of its UI. Reuse complete interactions through meaningful inputs, actions, projections, and outcomes. Add a capability to a workflow by supplying its dependencies, without reaching into another feature’s private event sequence or duplicating its policy.

<span id="explicit-behavior"></span>
<span id="bounded-work"></span>

## Give behavior and resources clear owners

Pure functions own decisions; domain operations own validity and authoritative acceptance; Effect owns execution and resource lifetimes. Effect UI owns frontend interaction state and rendering. Consider XState for backend workflows with events, waits, approvals, or parallel states. The host owns provider selection, transport, and application lifetime.

Assign each policy one owner at its declared scope. Bound retries, deadlines, concurrency, queues, and payloads. Distinguish a draft from an accepted write and requested cancellation from completed cleanup. Preserve the outcomes callers need to handle late results and uncertainty safely.

Observe outcomes, timing, retries, and cleanup so the limits in the design can be checked against actual execution.

<span id="valid-states"></span>

## Make illegal states unrepresentable

Model valid alternatives directly with strict TypeScript. Decode untrusted data with schemas at runtime boundaries. Express expected failures in the supported contract and model valid lifecycle transitions in the statechart.

Derive clients, handler requirements, validation, and API references from the same schema-based protocol where supported. Domain operations still enforce business rules; a valid shape alone does not establish permission, consistency, or correctness.

<span id="early-feedback"></span>
<span id="trustworthy-system"></span>

## Build discipline into the feedback loop

Important conventions need executable support. Use types for incompatible contracts, boundary checks for forbidden dependencies, tests for promised behavior, and runtime evidence for what actually happened. Written guidance explains the design; checks enforce the properties they can detect.

Make runtime evidence available during development. A person or agent should be able to inspect a failed or slow operation, test an explanation, and compare a fresh run after a change. [Useful retrieval](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability) closes that feedback loop.

Production and tests use the same supported contracts. Supply controlled dependencies for focused feedback and retain real integration evidence for provider and platform guarantees. Run the complete `pnpm check` before commits and handoffs, with Lefthook and CI enforcing the same gate. Correct failures and review automatic repairs. Reduce feature scope before weakening correctness.

<span id="earned-complexity"></span>

## Make complexity earn its place

Use the established responsibility model consistently. Keep helpers as functions, encapsulate a coherent capability as a service, and introduce packages when ownership, reuse, dependency enforcement, or verification needs justify them. A service for every helper and a package for every responsibility add concepts without necessarily improving the boundary.

For an additional tool, identify the missing capability, why the baseline cannot provide it, and the cost to own the addition. Adapt product-specific providers and interfaces within the architecture. Revise an architectural convention through a reasoned decision and affected checks, keeping the shared guidance aligned.

Follow [application composition](/docs/concepts/application-composition) for the responsibility model, [capability design in practice](/docs/concepts/capability-design) for a worked change, and [automated checks](/docs/concepts/automated-checks) for enforcement.
