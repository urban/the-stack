---
title: Using the skills
description: Choose a skill to start a project, migrate an existing application, or update dependencies with your agent.
section: Start here
order: 1
---

Choose the task that matches your project. For everyday feature work, give your agent the [Agents guide](/llms.txt), your repository instructions, and the behavior you want to change.

| What are you trying to do?                         | Skill                                | First result                       |
| -------------------------------------------------- | ------------------------------------ | ---------------------------------- |
| Start in an empty directory                        | [stack-setup](#set-up-a-new-project) | Preview the workspace and tools.   |
| Bring an existing project into line with The Stack | [stack-adopt](#adopt-the-stack)      | Review a staged migration plan.    |
| Upgrade packages or tools                          | [stack-update](#update-dependencies) | Review versions and compatibility. |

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

For repeated use, copy the entire skill folder, including any scripts and assets, into your agent's skills directory. Invoke it explicitly, for example with `$stack-adopt` in Codex. To refresh a skill, compare its folder with a newer trusted revision and preserve local edits before replacing it. The update skill manages project dependencies only.

## Set up a new project

Use [stack-setup](https://github.com/urban/the-stack/tree/main/skills/stack-setup) in an empty directory. Choose an Effect CLI or an Effect UI web app. A CLI can also include an in-memory SQLite connection check.

> Use stack-setup to preview a notes CLI with SQLite. Show me the files, dependency versions, and checks before creating anything.

Review the target directory and pinned tools, including the [TSRS prerelease](/docs/references/technologies/tsrs). Setup needs Node 26.13.0 or newer, pnpm, and a POSIX shell. After you approve, the script creates a workspace, installs dependencies, verifies the lockfile, and runs `pnpm check`.

Run `pnpm dev` to see **Ready** in the terminal or browser. Setup leaves Git hooks untouched. Review the generated README before installing the hook at the root of your own repository. Build the first product behavior next. The SQLite probe checks connectivity only. For persistent data or multiple interfaces, follow [A local-first application](/docs/concepts/local-first-application).

## Adopt The Stack

Use [stack-adopt](https://github.com/urban/the-stack/tree/main/skills/stack-adopt) when the project already contains code. Start with a behavior you can verify before and after the move.

> Assess this CLI with stack-adopt. Keep its commands and data format intact. Show me the smallest step I can test and how to undo it.

Expect a comparison with The Stack, affected files, risks, checks, and a rollback plan. You can stop there. For each approved step, ask your agent to run the same operation against disposable data and show what changed.

## Update dependencies

Use [stack-update](https://github.com/urban/the-stack/tree/main/skills/stack-update) for a named group of packages or a full workspace audit.

> Use stack-update to review Effect and its adapters. Show me breaking changes and blocked upgrades before installing anything.

Compare the declared, installed, latest stable, and proposed versions. After an approved update, review the lockfile changes, compatibility exceptions and [verification results](/docs/concepts/automated-checks). A package can be current even when your application still needs architectural changes.
