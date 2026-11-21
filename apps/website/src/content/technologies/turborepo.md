---
name: Turborepo
role: Schedule and cache tasks across the package graph.
principles:
  - id: early-feedback
    reason: Parallel scheduling and caching reduce unnecessary repeated work.
  - id: explicit-behavior
    reason: Task dependencies make repository execution order inspectable.
  - id: earned-complexity
    reason: The task graph should justify its configuration and maintenance costs.
resources:
  - label: Turborepo introduction
    href: https://turborepo.dev/docs
    description: Understand the package graph and the problems the build system addresses.
  - label: Configuring tasks
    href: https://turborepo.dev/docs/crafting-your-repository/configuring-tasks
    description: Learn task dependencies, inputs, outputs, and caching configuration.
related:
  - pnpm
  - oxlint
  - vitest
---

Turborepo coordinates package scripts and their dependencies. Its value should come from real task coordination and saved work. Give packages clear ownership or reuse; avoid boundaries that only add indirection. Declare task inputs and outputs carefully, and verify that caching preserves required check coverage.

## When to use it

**Start here.** Use package scripts while checks run acceptably and execution order is obvious. Package count alone does not justify a task runner.

**Adoption trigger.** Add Turborepo when cross-package dependencies require ordering or repeated expensive checks justify caching and affected-package selection.

**Cost to own.** Own cache inputs, outputs, invalidation, and a trustworthy full-check fallback.

## Design the verification graph with the capabilities

A capability package may need multiple focused tasks. Include affected consumers when shared contracts change; moving code into a package does not automatically reduce verification cost.

Separate affected selection, filtering within a runner, and reuse of cached results. Audit dependency and configuration inputs, environment, toolchains, and generated prerequisites. Record selected, executed, and reused tasks separately, and preserve a fresh full-run fallback. Caching does not establish that task selection was correct.

The Stack currently requires the complete `pnpm check` before commits or handoffs. Use focused tasks during iteration; introducing Turborepo does not authorize an affected-only replacement for that gate. See [automated checks and feedback](/docs/concepts/automated-checks/) for the evidence and policy requirements.
