---
title: Introduction
description: Make design decisions for local-first and distributed applications with TypeScript and Effect.
section: Start here
order: 0
---

A user saves a report on a train. The connection drops. Can they close the app? Will a teammate see the report?

Those are two different promises. **A device can confirm a local save. Sharing needs evidence from the recipient.** The distinction changes the interface, the work that runs in the background and the tests worth writing.

::Anchor{id="the-problem-it-addresses"}

## Start with one action

Describe what the user can rely on, even when something fails.

> Once the app says “saved on this device,” I can close it and reopen my report even if the train stays offline.

Follow the action through three questions.

1. **What counts as success?** If the report must survive a restart, an in-memory draft is insufficient.
2. **Who can confirm it?** The device can confirm storage. The team service can confirm receipt. Neither can say a teammate has read it.
3. **What could prove us wrong?** Quit offline and reopen the report. Reconnect, lose a reply and check for duplicate submissions.

Use [Values and principles](/docs/concepts/values-and-principles) to weigh tradeoffs. See [Local and distributed work](/docs/concepts/local-and-distributed) when several people or machines can act independently.

::Anchor{id="the-prescribed-stack"}
::Anchor{id="make-one-verified-change"}

## What The Stack chooses

Use strict TypeScript to describe the agreement, Effect Schema to check incoming data and Effect to run work that can fail or needs a service. Keep deterministic rules in plain functions. A [host](/docs/concepts/application-composition) supplies the services and owns their lifetime.

The [technology catalog](/docs/references/technologies) separates shared standards from tools for particular needs. For example, SQLite is the default for local transactions. A tool that searches a folder can leave the files in charge.

## Work with an agent

Give the agent the [guide](/llms.txt), your project's instructions and a user action. Try this before changing code.

> Show what the user can rely on today. Recommend the smallest change that meets the new requirement. Which fact would change your choice? Show a failure case and the check that would catch it.

::Anchor{id="what-this-release-provides"}

## Try it in a project

[The Stack Mono](https://github.com/urban/the-stack-mono) is a working example. [Follow a save](/docs/concepts/local-first-application) through a browser, a CLI and a shared database. For your own project, [choose a skill](/docs/skills) to build, migrate or review it.
