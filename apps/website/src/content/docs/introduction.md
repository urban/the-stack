---
title: Introduction
description: A principled way to build composable applications that people and agents can understand, change, and verify.
section: Start here
order: 0
---

The Stack is an opinionated blueprint for building applications with agents. It gives people and agents a consistent architecture: **program against contracts, compose capabilities, and select implementations at the application boundary.** The goal is software that stays understandable, reusable, and safe to change.

<aside class="audience-note" aria-label="Who this is for"><span class="eyebrow">Who this is for</span>Senior TypeScript and full-stack engineers. You do not need prior experience with Effect or XState to follow the ideas.</aside>

## The problem it addresses

An agent can produce working code and still introduce hidden dependencies, inconsistent error handling, or fragile control flow. Repeating a correction in a prompt does not make that correction enforceable.

The Stack builds discipline into the development path. Pure functions express decisions, services express operational capabilities, statecharts coordinate lifecycles, and the application host supplies concrete providers. Contracts and checks make the consequences of a change visible.

This is the pit of success the approach aims for: the ordinary path helps an agent preserve the design with less repeated steering. A capability explains what it does, guarantees, and owns. Callers can use that agreement without reconstructing private machinery; focused verification and runtime evidence support changing it with confidence.

Types and tests help check a change. [Runtime evidence](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability) shows what happened when the application ran. Make meaningful operations, failures, and timing visible, with a way for people and agents to inspect the same evidence.

## How the pieces fit

| Piece                                                             | Purpose                                                                            |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Values and principles](/docs/concepts/values-and-principles)     | Preserve the ability to change through contracts, ownership, and useful feedback.  |
| [Application composition](/docs/concepts/application-composition) | Define the responsibility model and how implementations connect.                   |
| [Capability design in practice](/docs/concepts/capability-design) | Reuse one capability across interfaces and replace a provider behind its contract. |
| [Technology choices](/docs/references/technologies)               | Support those decisions with a coherent toolbox.                                   |
| [Checks and feedback](/docs/concepts/automated-checks)            | Catch mistakes while the agent can still correct them cheaply.                     |
| [Agent skills](/docs/concepts/agent-skills)                       | Explain repeatable tasks and the context needed to perform them.                   |

## What this release provides

This site explains the approach and its tradeoffs. It includes a technology reference, glossary, and [agent-readable overview](/llms.txt). You can evaluate the ideas without installing anything.

<aside class="scope-note"><strong>Scope of this release.</strong> Executable setup workflows, packaged lint presets, and a reusable application starter are outside this release. These pages describe target application choices; the website itself is a static Astro project.</aside>

<details class="reading-path">
<summary>Suggested reading path</summary>
<ol>
<li><a href="/docs/getting-started">Getting started</a></li>
<li><a href="/docs/concepts/values-and-principles">Values and principles</a></li>
<li><a href="/docs/concepts/application-composition">Application composition</a></li>
<li><a href="/docs/concepts/capability-design">Capability design in practice</a></li>
<li><a href="/docs/references/technologies">Technology catalog</a></li>
<li><a href="/docs/concepts/automated-checks">Automated checks</a></li>
</ol>
</details>
