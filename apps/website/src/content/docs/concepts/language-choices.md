---
title: Language choices
description: Why strict TypeScript and explicit functional composition form the baseline.
section: Concepts
order: 1
---

The Stack uses strict TypeScript for target applications. The benefit is a shared language for describing valid data, contracts, and dependencies, with immediate feedback for people and agents.

## Use types to describe the domain

Prefer a precise set of valid alternatives to a bag of optional properties. A discriminated union makes the distinction visible:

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

[Effect](/docs/references/technologies/effect/) provides a common model for executable work: a success value, expected failures, and required services. Its value comes with a learning cost; use the abstractions consistently and keep domain decisions readable.

## Model state when the behavior calls for it

[XState](/docs/references/technologies/xstate/) is an additional choice for coordinated lifecycles. It is not required for every operation. A pure function, reducer, or Effect workflow may already describe the behavior clearly.

## Separate the language from the website framework

The application approach does not mandate a frontend framework or hosting provider. This documentation site uses Astro to publish Markdown and MDX as static pages. That publishing choice does not make Astro a required application dependency.

Explore [application composition](/docs/concepts/application-composition/) to see the boundaries those choices support.
