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

[Effect](/docs/references/technologies/effect/) provides a common model for executable work: a success value, expected failures, and required services. Use service contracts for coherent operational capabilities and Layers for host-owned provider assembly. Keep these roles consistent so an agent can follow a dependency without learning a different execution model in every feature.

## Use the same responsibility model throughout

Use plain functions for deterministic transformations and Effect for sequential operational work. Use [XState](/docs/references/technologies/xstate/) to coordinate event-driven lifecycles with waits, approvals, parallel states, and recovery. Keep the same ownership boundary as the feature grows: the chart owns transitions, Effect owns execution, and the host supplies providers.

## Separate the language from the website framework

The application approach does not mandate a frontend framework or hosting provider. This documentation site uses Astro to publish Markdown and MDX as static pages. That publishing choice does not make Astro a required application dependency.

Explore [application composition](/docs/concepts/application-composition/) to see the boundaries those choices support.
