---
title: Introduction
description: A practical blueprint for building applications with AI agents.
section: Start here
order: 0
---

The Stack brings together Urban Faubion’s preferred principles, architecture, and tools for agent-assisted development. Its goal is to increase development velocity by making the application easier to **understand, change, and verify.**

<aside class="audience-note" aria-label="Who this is for"><span class="eyebrow">Who this is for</span>Senior TypeScript and full-stack engineers. You do not need prior experience with Effect or XState to follow the ideas.</aside>

## The problem it addresses

An agent can produce working code and still introduce hidden dependencies, inconsistent error handling, or fragile control flow. Repeating a correction in a prompt does not make that correction enforceable.

The approach is to give people and agents a shared model, use tools that express that model, and turn recurring mistakes into useful automated feedback.

Capability design connects those choices: supported contracts explain what behavior does, guarantees, and owns, so people and agents can understand and change it without reconstructing unrelated internals. Verification is part of designing that boundary.

## How the pieces fit

| Piece                                                              | Purpose                                                                                |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| [Values and principles](/docs/concepts/values-and-principles/)     | Explain what good development optimizes for.                                           |
| [Application composition](/docs/concepts/application-composition/) | Give contracts, dependencies, behavior, and state clear owners.                        |
| [Capability design in practice](/docs/concepts/capability-design/) | Show how contracts, ownership, reuse, and verification fit together in an application. |
| [Technology choices](/docs/references/technologies/)               | Support those decisions with a coherent toolbox.                                       |
| [Checks and feedback](/docs/concepts/automated-checks/)            | Catch mistakes while the agent can still correct them cheaply.                         |
| [Agent skills](/docs/concepts/agent-skills/)                       | Explain repeatable tasks and the context needed to perform them.                       |

## What this release provides

This site explains the approach and its tradeoffs. It includes a technology reference, glossary, and [agent-readable overview](/llms.txt). You can evaluate the ideas without installing anything.

<aside class="scope-note"><strong>Scope of this release.</strong> Executable setup workflows, packaged lint presets, and a reusable application starter are outside this release. These pages describe target application choices; the website itself is a static Astro project.</aside>

<details class="reading-path">
<summary>Suggested reading path</summary>
<ol>
<li><a href="/docs/getting-started/">Getting started</a></li>
<li><a href="/docs/concepts/values-and-principles/">Values and principles</a></li>
<li><a href="/docs/concepts/application-composition/">Application composition</a></li>
<li><a href="/docs/concepts/capability-design/">Capability design in practice</a></li>
<li><a href="/docs/references/technologies/">Technology catalog</a></li>
<li><a href="/docs/concepts/automated-checks/">Automated checks</a></li>
</ol>
</details>
