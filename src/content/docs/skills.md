---
title: Using the skills
description: Build a new app, migrate an existing one or review a change with a coding agent.
section: In practice
order: 0
---

For everyday decisions, give your agent the [Agents guide](/llms.txt), the project's instructions and the behavior you need. Use a skill for a larger task.

::Anchor{id="review-the-specification-first"}

| Goal                            | Skill                                   | First result                                            |
| ------------------------------- | --------------------------------------- | ------------------------------------------------------- |
| Start in an empty directory     | [stack-setup](#set-up-a-new-project)    | A design tied to your requirements.                     |
| Change an existing design       | [stack-adopt](#adopt-the-stack)         | A migration plan that protects existing users and data. |
| Check standards or dependencies | [stack-update](#update-a-stack-project) | Findings with evidence and proposed fixes.              |

## Load a skill

Choose a trusted revision of the [skills](https://github.com/urban/the-stack/tree/main/skills). Check it out outside the target project and verify the commit.

```sh
git clone --no-checkout https://github.com/urban/the-stack.git stack-source
git -C stack-source checkout --detach COMMIT_SHA
git -C stack-source rev-parse HEAD
```

Give the agent the absolute path to the chosen `SKILL.md` or install its complete folder and invoke it by name. Each skill works independently. The setup skill bundles [The Stack’s tooling defaults](https://github.com/urban/the-stack/tree/main/skills/stack-setup/assets/defaults). Use the [Notes case study](/docs/concepts/local-first-application) to see how requirements affect a design.

All three skills start read-only. Explicit approval must cover edits, installs and checks that write files. Existing approval carries forward within its scope.

When applying setup, adoption or a full update, the skill creates or refreshes a shallow [Effect checkout](/docs/references/technologies/effect#check-the-installed-version) in `.agents/context/repos/effect/`. It adds the reference to the root `AGENTS.md` and keeps `.agents/context/repos/` out of Git. Reviews and plans leave the checkout untouched.

## What an agent must show

Require [evidence from the changed action](/docs/concepts/automated-checks#require-evidence-for-the-changed-action). Ask which installed Effect source and tests informed an unfamiliar API choice. For backend work, require successful and failed traces retrieved from Maple Local. For an Effect UI change, require the interaction and its outcome in Effect UI DevTools. A review identifies gaps. An implementation stays incomplete until the applicable checks pass.

## Set up a new project

Describe the actions, users and data lifetime. [Setup](https://github.com/urban/the-stack/tree/main/skills/stack-setup) builds and tests the requested behavior. Ask for a plan only to leave the directory untouched, or a scaffold only for runnable entry points and tools.

> Use $stack-setup to build a command that searches a folder of Markdown files. Leave the files untouched. You may create the app and install dependencies here. Show how you handle an unreadable file.

## Adopt The Stack

[Adoption](https://github.com/urban/the-stack/tree/main/skills/stack-adopt) compares the current behavior with each proposed step. Expect checks for distinct risks, affected callers and a way back.

> Use $stack-adopt to assess our offline forms. Preserve drafts and pending submissions across the migration. Show how to test an interrupted upload. Plan only.

::Anchor{id="update-dependencies"}

## Update a Stack project

[Update](https://github.com/urban/the-stack/tree/main/skills/stack-update) compares the project with the [standards history](/docs/references/changelog) and checks dependency compatibility. A full update upgrades all root and workspace dependencies to the [newest eligible releases](/docs/references/technologies/pnpm#select-the-newest-eligible-releases) and reports anything held back. You can narrow the scope.

> Use $stack-update to review our Effect upgrade. Which clients still send the old message format? Show the compatibility risk and the tests we need. Leave files unchanged.
