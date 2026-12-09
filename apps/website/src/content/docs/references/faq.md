---
title: FAQ
description: What the approach requires, when it helps, and what this release provides.
section: References
order: 2
---

## Who is The Stack for?

Senior TypeScript and full-stack engineers using agents to develop applications. The docs assume development experience and explain the less familiar stack concepts along the way.

## Why should I use it with an agent?

The Stack gives agents a consistent responsibility model and development path. They work from capability contracts, compose behavior through services, and select providers at the host. Checks make violations visible while the agent can correct them. The intended result is less repeated steering, more reusable behavior, and changes that are easier to review.

## Do I need every tool?

No. Strict TypeScript, Effect, workspaces, and the type-aware quality baseline are application conventions of The Stack. Every maintained Stack project also requires automatic formatting, safe lint fixes, Lefthook, and a root `pnpm check` that includes type checks and `pnpm test`. The formatter must cover the project’s source formats. Use Effect UI and Effect UI Kit for frontend work. Prefer state machines for coordinated backend workflows, browser checks for browser guarantees, and Turborepo when a task graph has demonstrated value. The architecture stays consistent as those needs arise. Experimental integrations require compatibility and lifecycle evidence.

## What should pnpm check do?

Run `pnpm format`, `pnpm lint`, `pnpm typecheck`, and `pnpm test` in sequence. Formatting writes changes. Linting applies safe automatic fixes and fails on unresolved issues. Lefthook runs the same gate before commits, and CI runs it again. This website implements that convention with Rust tsrs fast-mode checks, Effect-aware Oxlint on the Rust backend, Oxfmt, static acceptance tests, and browser tests. See [automated checks and feedback](/docs/concepts/automated-checks).

## Why Effect?

It gives work, expected errors, dependencies, concurrency, and resource lifetimes a shared model. That consistency can make code easier to inspect and test. Its abstractions take time to learn; the [Effect reference](/docs/references/technologies/effect) explains the tradeoff.

## When should I model a state machine?

Prefer a state machine when a backend workflow coordinates events, waits, approvals, parallel states, and recovery over a lifecycle. Keep pure transformations as functions and sequential operational work in Effect. Give each transition and recovery decision one owner. Use typed transitions or a reducer first; choose a library only when its benefits justify the dependency.

## What does one way to build mean?

Use the same model for each responsibility: pure decisions, Effect execution and capability services, Effect UI interaction state, state machines for coordinated backend workflows, and host-owned assembly. Product-specific providers and interfaces fit within that model. A deliberate architectural revision needs its rationale, affected consumers, checks, and guidance updated together.

## Does every function need a service?

A service owns a coherent operational capability with a supported contract. Keep deterministic helpers as plain functions inside that boundary. Create packages for ownership, reuse, dependency enforcement, or verification needs. This keeps the model consistent without multiplying abstractions.

## How do interfaces make implementations replaceable?

Callers depend on supported operations and guarantees, while the host supplies a concrete provider. Replace that provider behind the same contract and verify the same behavioral scenarios. Compatible types alone do not establish equivalent ordering, failure, acceptance, or cleanup behavior. The [reservation example](/docs/concepts/capability-design#replace-a-provider-through-the-same-contract) shows the change.

## Does it require a particular coding agent?

No. The principles and checks belong to the project. Skill discovery and hook integration vary by agent; do not assume that a documented workflow is automatically installed or enforced in your client.

## What can I use today?

Read the concepts, evaluate the tool choices, follow the public upstream resources, and give your agent the [overview](/llms.txt). This release does not provide a working starter, a published installer, or packaged setup and migration workflows.

## Can I use these ideas in an existing application?

Yes. Assess the existing contracts, ownership, dependencies, and checks against the responsibility model. Identify concrete gaps and migrate in runnable slices, preserving product behavior and data. Keep the destination consistent rather than adding a competing pattern for each feature. Resolve release compatibility before changing dependencies.

## Does this mandate a frontend or cloud provider?

Stack frontends use [Effect UI and Effect UI Kit](/docs/concepts/effect-ui-integration). The cloud provider and hosting arrangement depend on the product.

## Does every capability need its own package?

No. Choose a coherent responsibility and supported contract first. Contracts, live implementations, and testing implementations can share one package with independently safe public entries. Ownership, reuse, dependency enforcement, and verification needs justify package boundaries. See [application composition](/docs/concepts/application-composition).

## Can focused tests replace the full check gate?

Use focused tasks during iteration, then run the complete `pnpm check` before commits or handoffs. Affected selection, runner filtering, and caching serve different purposes and each needs evidence. They shorten iteration while the complete gate remains the shared commit and handoff requirement. See [automated checks and feedback](/docs/concepts/automated-checks).

## Does a passing check mean the agent’s work is correct?

It means the work passed those checks. The checks can miss product behavior, real-provider failures, accessibility problems, or a wrong requirement. Review and appropriate integration tests remain necessary.

## Where is the source?

The website source is in the [public GitHub repository](https://github.com/urban/the-stack). The project evolves as its ideas are applied and refined.
