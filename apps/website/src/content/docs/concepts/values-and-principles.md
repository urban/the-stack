---
title: Values and principles
description: The criteria behind the architecture and tool choices.
section: Concepts
order: 0
---

The Stack starts with four values. Tools earn their place by supporting them.

| Value             | What it means in practice                                                   |
| ----------------- | --------------------------------------------------------------------------- |
| Understandability | Explicit contracts, behavior, and rationale.                                |
| Confidence        | Valid data, visible failures, and verifiable guarantees.                    |
| Fast feedback     | Automatic repairs and actionable failures close to the moment of a mistake. |
| Simplicity        | Fewer concepts and tools, each with a clear purpose.                        |

These values lead to nine principles for people and agents working on the same application.

<span id="valid-states"></span>

## Make illegal states unrepresentable

Model valid possibilities directly. Use TypeScript unions for data, schemas for runtime boundaries, and statecharts for meaningful transitions. Types cannot establish runtime correctness; test the boundaries where assumptions can fail.

For an agent, a precise model rules out whole classes of plausible but invalid implementations.

<span id="early-feedback"></span>

## Keep feedback loops fast, tight, and early

Reveal problems close to where they are introduced. Compiler diagnostics, lint rules, and focused tests give the agent concrete information to act on. A build that transpiles successfully is not evidence that type checking or behavior checks ran.

Every Stack project uses `pnpm check` as its complete feedback loop. It delegates to writing formatting, safe lint fixes, strict type checks, and `pnpm test`. Fix mechanical issues automatically; report remaining correctness failures so the agent can correct its work and run the gate again. Successful automatic repairs should not become style warnings for the agent to resolve manually.

Use Lefthook to run the same command before every commit and run it again in CI. Keep failures blocking, review the automatic edits, and preserve test coverage rather than bypassing the gate. See [automated checks and feedback](/docs/concepts/automated-checks/) for the script convention and its limits.

<span id="explicit-behavior"></span>

## Make behavior explicit

Give control flow and mutable state clear owners. A function or reducer may be enough; use a statechart when events, waits, cancellation, or recovery need an explicit model. Assign each retry, timer, and cancellation policy one owner.

<span id="shared-understanding"></span>

## Build a shared understanding

Use product language for names, states, outcomes, and dependencies. Explain why a decision exists, including its assumptions and tradeoffs. People and agents need the same model; that model still needs human review and tests.

<span id="functional-composition"></span>

## Favor composition that compounds

Keep pure decisions separate from effects. Compose explicit contracts and services so a new capability can build on work already done. Consistent interfaces reduce the context needed to understand a change. Add abstractions when they reduce future effort.

<span id="deep-modules"></span>

## Design deep modules with simple APIs

Hide substantial implementation behind a small, coherent interface. This follows John Ousterhout’s deep-module idea in _A Philosophy of Software Design_. Callers should learn the contract rather than the implementation’s special cases. Avoid wrappers that merely pass every detail through.

<span id="bounded-work"></span>

## Bound work and resource use

Define timeouts, retry budgets, concurrency limits, queue capacity, and payload bounds deliberately. Typed code can still retry forever or exhaust resources. Test expiry, overload, cancellation, and cleanup alongside success.

<span id="earned-complexity"></span>

## Make complexity earn its place

Name the requirement, the simpler alternative, and the cost to own a new tool. Count configuration, integration, upgrades, and debugging. Code size and team size alone do not justify a dependency. A small application can still need strong recovery guarantees.

<span id="trustworthy-system"></span>

## Ship a smaller, trustworthy system

Reduce scope before weakening correctness. Define the guarantees of each shipped capability and verify them. Deliberately missing features are acceptable; broken recovery and known corruption undermine the foundation for further work.

See the [technology catalog](/docs/references/technologies/) for how these principles inform individual choices.
