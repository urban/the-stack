---
title: Agent skills
description: Give repeatable tasks focused guidance, context, and verification.
section: Concepts
order: 6
---

A skill packages guidance for a repeatable task. It can explain when the task applies, what context to read, how to perform it, and how to check the result.

## Instructions, skills, and tools

| Mechanism            | Job                                                                |
| -------------------- | ------------------------------------------------------------------ |
| Project instructions | Establish repository-wide expectations and boundaries.             |
| Skill                | Guide a particular kind of task when needed.                       |
| Tool                 | Perform an operation, such as reading a file or running a command. |
| Automated check      | Reject a concrete mistake or verify observable behavior.           |

A skill can tell an agent to run checks. The repository’s actual configuration determines whether those checks exist and what they enforce.

## What a useful skill contains

- A clear name and description of when to use it.
- Prerequisites and the relevant source of truth.
- Focused steps and supported commands.
- Expected outcomes and meaningful verification.
- Side effects and approval boundaries.

Bundle any required references with the skill. Keep examples aligned with shipped behavior. A folder’s location alone does not guarantee that an agent can discover it.

## Skills for contributors and consumers

Internal development guidance helps an agent work on the repository. A product may also publish skills for its users: operating its CLI, performing a domain task, or applying product knowledge.

Publish a skill when repeatable guidance adds value beyond ordinary help and documentation. Do not add empty scaffolding merely to satisfy a convention.

## Give tasks focused architectural context

An implementation skill should guide the agent through the same contract-first development path as the rest of the project. Point to the maintained sources for:

- The capability’s supported contract: what it does, guarantees, and owns.
- The owners of authoritative state, decisions, and resources.
- Supported consumers, dependency boundaries, and host wiring.
- Focused verification tasks, affected-consumer checks, and required integration evidence.
- The expected interactions and observable outcomes the task must support.

Keep steps aligned with the responsibility model: pure decisions, Effect operations and capability services, Effect UI interaction state, state machines for coordinated backend workflows, and host-owned provider assembly. Identify whether the task changes an implementation or its supported agreement. Expand investigation to affected consumers when a change crosses that boundary. Avoid teaching a competing architecture in a task-specific skill.

The [reservation design example](/docs/concepts/capability-design) shows how contracts, ownership, and verification supply that context. A skill can point to those sources and supported commands rather than duplicating implementation details. Require the complete project gate before handoff and keep guidance aligned with the actual application.

## What is available here

This MVP publishes conceptual guidance and an [agent-readable overview](/llms.txt). It does not distribute installable setup, migration, or update skills. Reading the overview does not configure your agent or grant permission to change a project.
