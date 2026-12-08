---
title: Glossary
description: Short definitions for the language used throughout The Stack.
section: References
order: 1
---

## Agent-assisted development

Development where an AI agent performs tasks using project context and tools, with people defining goals and reviewing results.

## Contract

A supported description of what a capability does, guarantees, and owns: its operations, inputs, outputs, dependencies, expected failures, and relevant lifecycle guarantees.

## Interface

The supported agreement a caller programs against, including behavior and obligations as well as signatures. In The Stack, a capability contract defines that agreement; a TypeScript `interface` declaration can express part of it.

## Pit of success

A design goal where ordinary use of the architecture, tools, and feedback helps people and agents preserve the intended guarantees. Checks and defaults make the desired development path easier to follow.

## Capability

Coherent behavior encapsulated behind a supported contract with clear ownership. A capability need not correspond to a separate package, process, or deployment.

## Authority

Ownership of the accepted fact or decision other parts of the application rely on. A UI draft or a view’s projection does not become authoritative merely because it holds related state.

## Complete interaction

A reusable interaction that encapsulates controls, local workflow, and event handling behind meaningful inputs, actions, projections, and outcomes. Its underlying backend behavior can remain independently reusable.

## Schema

A description of valid data used to check or convert values at runtime. TypeScript types alone do not validate incoming data.

## Pure function

A decision or transformation whose result depends on its inputs and which performs no external side effects.

## Effect

A description of executable work, including its success value, expected failures, and required services. See [Effect](/docs/references/technologies/effect).

## Typed failure

An expected failure represented explicitly in an operation’s type, so callers can understand and handle it.

## Defect

An unexpected failure, such as a programming bug or violated invariant. It is distinct from an expected operating failure.

## Service

A named interface for a job the application needs, supplied explicitly rather than hidden in global state.

## Layer

Effect’s mechanism for constructing services and supplying their dependencies.

## Adapter

A concrete implementation that connects an application-owned interface to a provider, protocol, or external system.

## Testing implementation

An explicitly supplied implementation of the same supported contract used in production, with controllable behavior for deterministic tests. It cannot establish guarantees that require evidence from the real provider or platform.

## Composition root

A designated application boundary where the host selects concrete providers, assembles dependencies, and owns runtime startup and shutdown. Reusable workflows request contracts rather than selecting their own providers.

## Statechart

A model of named states and permitted transitions, with support for hierarchy and parallel behavior. For frontend transitions, see [Effect UI integration](/docs/concepts/effect-ui-integration). For optional backend orchestration, see [State Machines](/docs/references/technologies/state-machines).

## Scope

A lifetime boundary for work and resources. Ending a scope releases the resources it owns.

## Monorepo and workspace

A monorepo holds related product packages in one repository. A workspace is a package managed within that repository’s package configuration.

## Skill

Focused, reusable agent guidance for a task. It may include references, scripts, and verification steps.

## Quality gate

A command or workflow that requires a defined set of checks to pass before work proceeds.

## Affected selection

Choosing which verification tasks a change requires from its dependencies and affected consumers. It is distinct from filtering work inside a runner or reusing cached evidence.

## Runner filtering

Narrowing execution inside a selected task, for example to specific test cases. A filter alone does not establish that all affected behavior was selected.

## Caching

Reusing earlier task results for declared inputs. Trustworthy reuse depends on complete inputs and correct invalidation; it does not prove that the right tasks were selected.

## Type-aware linting

Static analysis that uses TypeScript type information in addition to source syntax.

## MCP

Model Context Protocol, a protocol through which agent clients can discover and call tools. This site does not provide an MCP server.
