---
name: stack-setup
description: Choose a design, plan a workspace or build a local-first or distributed TypeScript and Effect app in an empty directory.
---

# Set up a project

Start read-only. Read project instructions and the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Use a matching local copy when available. Open only relevant pages. Defer steps whose rules you cannot verify.

## Decide

Which actions must work [offline](https://the-stack.urbanfaubion.com/docs/concepts/local-and-distributed.md)? Who confirms success? For shared storage, the [Notes example](https://the-stack.urbanfaubion.com/docs/concepts/local-first-application.md) shows when a CLI can write directly and when it needs a service. Drop any feature you cannot trace to a requested outcome.

For shared writes, explain how the writer handles partial failure, competing edits and retries after a [lost reply](https://the-stack.urbanfaubion.com/docs/concepts/execution-policies.md).

For design advice or a general plan, stop here. Aim for one short paragraph including checks. Give the simplest design, deciding fact, tradeoff, material assumptions and what would change your choice. [Cover each distinct risk](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md) with a concrete action and observable result. Omit setup details.

## Plan the implementation

Separate specifications from implementations. Propose the specification for one action using [Application composition](https://the-stack.urbanfaubion.com/docs/concepts/application-composition.md). Show success and failure. Resolve consequential product questions.

Only for an explicit implementation plan or build, identify the destination, files, dependencies, commands and side effects. Include the applicable feedback checks and their prerequisites. Stop here for a plan.

## Create the workspace

Keep this skill outside the target. Inspect the Git root, status, tracked files and hidden entries. For a missing directory check its parents first. Stop on existing projects, missing tracked files, nested workspaces or ambiguous links. Never clear a directory.

Require explicit approval covering the destination, writes and installs. Reuse prior approval. Immediately before writing, run `node /absolute/path/to/stack-setup/scripts/inspect.mjs` in the target and verify its printed path, including after directory creation. Preserve metadata. Create new files exclusively. Merge additions to existing `AGENTS.md` and `.gitignore` files. Stop on symlinks or collisions. Inspect interrupted work before resuming.

Add `/.agents/context/repos/` to the root `.gitignore` if needed. From the project root run `node /absolute/path/to/stack-setup/scripts/sync-effect.mjs` using [this skill’s helper](scripts/sync-effect.mjs). The helper clones or refreshes the latest Effect commit at depth one. Report the commit or any refresh failure.

Merge this section into the root `AGENTS.md`, preserving existing instructions.

```md
## Effect

When writing Effect code, inspect `.agents/context/repos/effect/` for idiomatic usage, tests, module structure and API design. Treat `.agents/context/repos/effect/LLMS.md` as authoritative for Effect patterns. Verify API availability against the installed version.
```

1. Follow [pnpm](https://the-stack.urbanfaubion.com/docs/references/technologies/pnpm.md) for version selection, ownership and frozen installs. The Stack’s [version pins](assets/defaults/versions.json) are a compatibility reference. Select only the packages the project needs.
2. Adapt [changeset.json](assets/defaults/changeset.json) into `.changeset/config.json` per [Changesets](https://the-stack.urbanfaubion.com/docs/references/technologies/changesets.md). Copy the other six [defaults](assets/defaults) unchanged into `tooling/defaults/`, stripping only the final `.txt` from `.ts.txt` names.
3. Extend the tsconfig and re-export the formatter and [Oxlint defaults](assets/defaults/oxlint.ts.txt) from the root configs. The defaults allow unstable and experimental Effect APIs without warnings.
4. Spread `testDefaults` into the Node options for [Vitest](https://the-stack.urbanfaubion.com/docs/references/technologies/vitest.md). Choose runtime types and test projects locally. In each package whose tests run Effect programs, declare `@effect/vitest` and `vitest` in `devDependencies`. Use `it.effect` from `@effect/vitest` and return the Effect so the runner manages its scope. Use `it.live` when the test needs real time and plain Vitest for pure assertions.
5. Configure [checks](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md), [compiler and lint compatibility](https://the-stack.urbanfaubion.com/docs/references/technologies/tsrs.md) and [hooks](https://the-stack.urbanfaubion.com/docs/references/technologies/lefthook.md) before installing. Ignore secrets, local data and generated files. Leave remotes, releases and existing user data untouched.

## Require evidence for the implementation

For each caller-visible failure, [choose the cheapest reliable check](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md#when-can-a-test-be-retired). Credit guarantees the design already supplies and test what can still break.

Add the applicable checks to the root `pnpm check` and CI. Record how to run them and what to report in the project's agent instructions. Preserve existing instructions. Exercise the requested action with disposable data.

- For unfamiliar APIs, consult the [installed Effect guidance, source and tests](https://the-stack.urbanfaubion.com/docs/references/technologies/effect.md#check-the-installed-version). Cite the resolved version, paths and behavior.
- For backend operations, set up a disposable trace store. Verify raw OTLP export and independently retrieve a success and expected failure from [Maple Local](https://the-stack.urbanfaubion.com/docs/references/technologies/maple.md#verify-the-trace). Report trace IDs, span relationships, statuses and sensitive data checks.
- For Effect UI changes, enable the development inspector and reproduce the interaction in [Effect UI DevTools](https://the-stack.urbanfaubion.com/docs/concepts/effect-ui-integration.md#inspect-an-interaction). Report the route or case, actions, Messages, Model changes, Command outcomes and visible result.

[Missing evidence blocks completion](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md#require-evidence-for-the-changed-action). Report any gap in a review. Skip runtime tools for static pages and pure libraries.

## Build and verify

Deliver requested behavior. For a scaffold, verify runnable entry points and name deferred features. Consult [SQLite](https://the-stack.urbanfaubion.com/docs/references/technologies/sqlite.md) for local transactions, [Effect UI](https://the-stack.urbanfaubion.com/docs/concepts/effect-ui-integration.md) for interactions and [agent workflows](https://the-stack.urbanfaubion.com/docs/concepts/agent-workflows.md) for agent actions.

Exercise real interfaces with disposable data. Interrupt shared work and check each participant’s view. Run `pnpm check`, review repairs and rerun after fixes. Stop test processes. Document startup and storage. Report evidence, gaps, hook status and risks.
