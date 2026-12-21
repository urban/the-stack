---
title: Using the skills
description: Choose a skill to start a project, migrate an existing application, or review standards and dependencies with your agent.
section: Start here
order: 1
---

Choose the task that matches your project. For everyday feature work, give your agent the [Agents guide](/llms.txt), your repository instructions, and the behavior you want to change.

| What are you trying to do?                         | Skill                                   | First result                      |
| -------------------------------------------------- | --------------------------------------- | --------------------------------- |
| Start in an empty directory                        | [stack-setup](#set-up-a-new-project)    | Build and test the requested app. |
| Bring an existing project into line with The Stack | [stack-adopt](#adopt-the-stack)         | Review a staged migration plan.   |
| Review standards or upgrade dependencies           | [stack-update](#update-a-stack-project) | Review drift and compatibility.   |

## Review the specification first

All three skills [separate specifications from implementations](/docs/concepts/values-and-principles#specifications). Setup proposes the agreement and examples. Adoption compares the old and new behavior for each step. Update looks for drift, including a change in provider policy with identical signatures.

Expect the agent to identify branded values, callers, permissions, retained data and failure behavior. For example, ask what happens if a create succeeds but its reply is lost. A useful answer identifies the affected operation, whether replay is safe and the check that proves it. Use the [same review questions](/docs/concepts/automated-checks#review-the-change-with-an-agent) during everyday feature work.

## Load a skill

Pick a commit containing the [skill you want](https://github.com/urban/the-stack/tree/main/skills). From outside your target project, replace `COMMIT_SHA` with its full commit ID. Use a fresh directory so you can review the files before running them.

```sh
git clone --no-checkout https://github.com/urban/the-stack.git stack-source
git -C stack-source checkout --detach COMMIT_SHA
git -C stack-source rev-parse HEAD
```

Check that the printed ID matches your chosen revision. If you already have a trusted checkout, use it directly. Each skill works independently with the [Agents guide](/llms.txt).

For example, in Codex, open your target project and give the full path to the skill in the other checkout.

```text
Read /path/to/stack-source/skills/stack-adopt/SKILL.md.
Assess this project and show me a migration plan. Leave files unchanged.
```

For repeated use, copy the entire skill folder, including any scripts and assets, into your agent's skills directory. Invoke it explicitly, for example with `$stack-adopt` in Codex. To refresh a skill, compare its folder with a newer trusted revision and preserve local edits before replacing it. The update skill leaves installed skills alone. Each skill starts read-only. Approve the scope before edits, installs or checks that write files. Your agent should reuse any explicit approval already covering that work.

## Set up a new project

Use [stack-setup](https://github.com/urban/the-stack/tree/main/skills/stack-setup) in an empty directory. Describe the actions, interfaces and data lifetime. Your agent uses [the standard layout](/docs/concepts/local-first-application) to choose the packages and tools.

> Use stack-setup to build a notes app here. I want to create, list and rename notes from both the browser and the terminal. Preserve edits across restarts and warn me when another editor changes my note. You may create the project and install its dependencies here. Show me both interfaces working.

Expect a plan connecting each requirement to code and checks. Your agent asks before writing unless you already authorized that work. It builds the requested features, runs `pnpm check`, exercises them and returns commands and evidence. For this example, check that accepted notes survive restart, that creating a second note preserves an unsaved edit and that [a lost reply](/docs/concepts/local-first-application#review-a-lost-reply) blocks another write until refresh. The optional [human approval harness](/docs/concepts/agent-workflows) stays outside ordinary setup.

Ask for **a plan only** to leave the directory untouched. Ask for **a scaffold only** to set up runnable entrypoints and tooling without product features.

Setup bundles a snapshot of the [tooling defaults](https://github.com/urban/the-stack-mono#reuse-the-tooling-defaults) from [The Stack Mono](https://github.com/urban/the-stack-mono). You can use each skill without cloning Mono. The snapshot uses Node 26.13.0, pnpm 12.29.0, a POSIX shell and a [TSRS prerelease](/docs/references/technologies/tsrs).

Select the newest eligible stable manager and dependencies with dated registry evidence. Review exceptions, the frozen lockfile and automatic fixes. Every new workspace includes a [pnpm catalog](/docs/references/technologies/pnpm) and [Changesets](/docs/references/technologies/changesets) for package versions. Setup leaves releases to you. Existing [SQLite histories](/docs/references/technologies/sqlite#run-ordered-migrations) need a separate migration plan, approval, backup and restore test. Hook installation requires authorization and a conflict check at the project’s Git root.

## Adopt The Stack

Use [stack-adopt](https://github.com/urban/the-stack/tree/main/skills/stack-adopt) when the project already contains code. Start with a behavior you can verify before and after the move.

> Assess this CLI with stack-adopt. Keep its commands and data format intact. Show me the smallest step I can test and how to undo it.

Expect a comparison with The Stack, affected files, risks, checks, and a rollback plan. You can stop there. For each approved step, ask your agent to run the same operation against disposable data and show what changed. For a CLI migration compare stdout, stderr and exit status. For a storage change, compare history before and after upgrade and try a failed startup.

::Anchor{id="update-dependencies"}

## Update a Stack project

Use [stack-update](https://github.com/urban/the-stack/tree/main/skills/stack-update) to compare your project with the current principles, architecture, tools, checks and dependency releases.

> Review this workspace with stack-update. Trace a real operation and tell me where our code or configuration has drifted. Show me the risks, verification and rollback for each proposed change. Keep the review read-only.

The [Stack changelog](/docs/references/changelog) identifies changes since your last review. A matching ID still calls for a check against the implementation. Without a known ID, expect a full review of applicable standards. You can keep the ID and outstanding exceptions in existing project notes. No new tracking file is required.

You can also limit the request to standards alone or a specific dependency group.

> Use stack-update to review Effect and its adapters. Show me breaking changes and blocked upgrades before installing anything.

Compare the declared, installed, latest stable, and proposed versions. After an approved update, review the lockfile changes, compatibility exceptions and [verification results](/docs/concepts/automated-checks). For example, after upgrading lint tooling, ask which violations the [patched command](/docs/concepts/automated-checks#enforce-supported-architectural-boundaries) rejected in application and test files. Approval to upgrade packages leaves remote settings unchanged.
