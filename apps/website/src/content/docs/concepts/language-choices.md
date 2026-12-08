---
title: Language choices
description: Why strict TypeScript and explicit functional composition form the baseline.
section: Concepts
order: 1
---

The Stack uses strict TypeScript for target applications. The benefit is a shared language for describing valid data, contracts, and dependencies, with immediate feedback for people and agents.

## Use types to describe the domain

Model a precise set of valid alternatives. A discriminated union makes the distinction visible:

```ts
type Result =
  | { status: "pending" }
  | { status: "complete"; value: string }
  | { status: "failed"; reason: string };
```

A pending result cannot accidentally carry a success value. Changes to the model give callers useful compiler feedback.

Types do not validate incoming JSON. Decode unknown data with a runtime schema at the boundary.

## Keep pure decisions simple

Use plain functions and immutable values for decisions that need no I/O. Keep dependencies and effects explicit rather than hiding them in globals, constructors, or module initialization.

[Effect](/docs/references/technologies/effect) provides a common model for executable work: a success value, expected failures, and required services. Use service contracts for coherent operational capabilities and Layers for host-owned provider assembly. Keep these roles consistent so an agent can follow a dependency without learning a different execution model in every feature.

## Use the same responsibility model throughout

Use plain functions for deterministic transformations and Effect for sequential operational work. Prefer [state machines](/docs/references/technologies/state-machines) for backend lifecycles with waits, approvals, parallel states, and recovery. In that combination the chart owns workflow transitions, Effect owns execution, and the host supplies providers.

## Separate the language from the website framework

Use [Effect UI](/docs/references/technologies/effect-ui) and its [headless kit](/docs/references/technologies/effect-ui-kit) for Stack frontends. The product determines the deployment and hosting provider. Static content can be rendered at build time.

Explore [application composition](/docs/concepts/application-composition) to see the boundaries those choices support.
