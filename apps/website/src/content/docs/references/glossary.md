---
title: Glossary
description: Short definitions for the language used throughout The Stack.
section: References
order: 1
---

## Agent-assisted development

Development where an AI agent performs tasks using project context and tools, with people defining goals and reviewing results.

## Contract

The accepted input, observable output, and failure behavior of an operation.

## Schema

A description of valid data used to check or convert values at runtime. TypeScript types alone do not validate incoming data.

## Pure function

A decision or transformation whose result depends on its inputs and which performs no external side effects.

## Effect

A description of executable work, including its success value, expected failures, and required services. See [Effect](/docs/references/technologies/effect/).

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

## Composition root

An entry point where concrete dependencies are assembled and the application is started.

## Statechart

A model of named states and permitted transitions, with support for hierarchy and parallel behavior. See [XState](/docs/references/technologies/xstate/).

## Scope

A lifetime boundary for work and resources. Ending a scope releases the resources it owns.

## Monorepo and workspace

A monorepo holds related product packages in one repository. A workspace is a package managed within that repository’s package configuration.

## Skill

Focused, reusable agent guidance for a task. It may include references, scripts, and verification steps.

## Quality gate

A command or workflow that requires a defined set of checks to pass before work proceeds.

## Type-aware linting

Static analysis that uses TypeScript type information in addition to source syntax.

## MCP

Model Context Protocol, a protocol through which agent clients can discover and call tools. This site does not provide an MCP server.
