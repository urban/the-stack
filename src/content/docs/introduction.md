---
title: Introduction
description: Make design decisions for local-first and distributed applications with TypeScript and Effect.
section: Start here
order: 0
---

A user saves a report on a train. The connection drops. Can they close the app? Will a teammate see the report?

**Saving and sharing are two promises.** Decide [what must survive, what works offline and what needs agreement](/docs/concepts/local-and-distributed) for each.

::Anchor{id="the-problem-it-addresses"}

## Start with one action

1. **Define the promise.** “Saved on this device” means the user can quit and reopen the report offline.
2. **Identify the owner.** The device confirms storage. The team service can confirm receipt. Neither knows whether a teammate read it.
3. **Choose the simplest design.** Keep a private report on the device. If the user wants automatic delivery, keep a pending request with the saved report.
4. **Verify the result.** Reopen offline. For delivery, drop the reply after acceptance and retry. Check that the team received the report once.

Use [Values and principles](/docs/concepts/values-and-principles) when more than one design fits.

::Anchor{id="the-prescribed-stack"}
::Anchor{id="make-one-verified-change"}

## What The Stack chooses

Use strict TypeScript to describe the agreement, Effect Schema to check incoming data and Effect to run work that can fail or needs a service. Keep deterministic rules in plain functions. A [host](/docs/concepts/application-composition) supplies the services and owns their lifetime.

The [technology catalog](/docs/references/technologies) separates shared standards from tools for particular needs. For example, SQLite is the default for local transactions. A tool that searches a folder can leave the files in charge.

## Work with an agent

Give the agent the [guide](/llms.txt), your project's instructions and a user action.

> Show what the user can rely on and who confirms it. Recommend the simplest change. What would change your choice? How would we verify the result? Leave files unchanged.

::Anchor{id="what-this-release-provides"}

## Try it in a project

[The Stack Mono](https://github.com/urban/the-stack-mono) is a working example. [Follow a save](/docs/concepts/local-first-application) through a browser, a CLI and a shared database. For your own project, [choose a skill](/docs/skills) to build, migrate or review it.
