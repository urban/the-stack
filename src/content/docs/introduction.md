---
title: Introduction
description: One Effect-first path from a product requirement to a verified local application.
section: Start here
order: 0
---

The Stack is an opinionated blueprint for building local-first applications with agents. **Separate specifications from implementations.** Review an operation's inputs, outcomes, dependencies and data changes in one place. Compose its behavior through Effect and select implementations at the application host. Clear ownership, automated checks, and inspectable runtime evidence make changes easier to understand and verify.

:::Audience{label="Who this is for"}
TypeScript engineers developing applications with agents. The docs explain the Effect-specific concepts as they arise.
:::

## The problem it addresses

An agent can produce working code with hidden dependencies, competing state models, or fragile recovery. Repeated prompting does not enforce an architecture. Give people and agents one development path, with checks that expose mistakes while the change is still local.

## The prescribed stack

| Responsibility              | Choice                                                                   |
| --------------------------- | ------------------------------------------------------------------------ |
| Domain rules and contracts  | Strict TypeScript, pure functions, and Effect Schema.                    |
| Operations and dependencies | Effect services, Layers, scopes, and typed failures.                     |
| Frontend                    | Effect UI, its headless kit, and internal Effect RPC.                    |
| Local data                  | SQLite through Effect SQL and its Migrator.                              |
| Coordinated lifecycles      | Explicit state transitions; Effect executes the requested work.          |
| Verification                | Vitest, Effect-aware helpers, Story/Scene/Play, and real-browser checks. |
| Runtime feedback            | Effect instrumentation, OTLP export, and Maple Local.                    |
| Workspace and releases      | pnpm workspaces, a shared catalog and Changesets.                        |
| Development gate            | pnpm, Oxfmt, type-aware Oxlint, Effect diagnostics, and Lefthook.        |

Conditions determine whether a responsibility exists: a CLI needs no frontend, and a pure tool may need no database. The prescribed approach stays consistent when those responsibilities appear. Public HTTP is a versioned external surface; internal RPC can expose richer application capabilities.

## Make one verified change

1. **Write the specification.** Name the capability, its branded domain values, expected failures, required services and guarantees. Show one success and one failure before writing the implementation.
2. **Implement shared behavior.** Keep decisions pure and operational dependencies explicit. Put executable hosts in `apps/` and reusable code in `packages/`.
3. **Assemble at the host.** Supply providers and declare resource scopes. Complete migrations before accepting database operations.
4. **Verify and inspect.** Test supported outcomes, exercise real integrations, and retrieve a trace of an actual operation and expected failure.
5. **Pass the gate.** Run `pnpm check`, review automatic repairs, correct failures, and retain the evidence needed to review the change.

## Work with an agent

Supply the [agent overview](/llms.txt), the product outcome, and repository instructions. Have the agent identify the existing contract, callers, state authority, host wiring, and relevant checks. Expand the investigation when a change crosses those boundaries. Preserve behavior and data during migration, then remove the displaced path.

> Show me the specification before and after. Who can invoke this operation? What data can it return, store or disclose on failure? Show me what happens if the reply is lost and link the test that proves it.

Use the [review checklist](/docs/concepts/automated-checks#review-the-change-with-an-agent) to focus human review on the consequential decisions.

For a new workspace, a staged migration, or a review of standards and dependencies, [choose a skill](/docs/skills). For everyday changes, start with the guide and the checks already in your repository.

## What this release provides

This guide explains the architecture. [The Stack Mono](https://github.com/urban/the-stack-mono) is the runnable reference implementation. Its Notes app lets you create, list, and rename notes from a browser and a CLI backed by the same SQLite database.

Follow the [quick start](https://github.com/urban/the-stack-mono#quick-start), then [try a conflicting edit](/docs/concepts/local-first-application#run-the-notes-app). The browser should keep your unsaved draft when the CLI changes the same note.

Continue through the reading path: [Principles](/docs/concepts/values-and-principles), [Architecture](/docs/concepts/application-composition), [Local-first application](/docs/concepts/local-first-application), [Effect UI](/docs/concepts/effect-ui-integration), then [Checks and feedback](/docs/concepts/automated-checks). For work that can fail or outlive a request, continue with [Execution policies](/docs/concepts/execution-policies) and [Agent workflows](/docs/concepts/agent-workflows). Use the [technology catalog](/docs/references/technologies) and [glossary](/docs/references/glossary) as references.
