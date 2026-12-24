---
name: stack-setup
description: Choose a design, plan a workspace or build a local-first or distributed TypeScript and Effect app in an empty directory.
---

# Set up a project

Start read-only. Read project instructions and the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Use a matching local copy when available. Open only relevant pages. Defer steps whose rules you cannot verify.

## Decide

Which actions must work [offline](https://the-stack.urbanfaubion.com/docs/concepts/local-and-distributed.md)? Who confirms success? Borrow reasoning from examples. Drop any feature you cannot trace to a requested outcome.

For shared writes, explain how the writer handles partial failure, competing edits and retries after a [lost reply](https://the-stack.urbanfaubion.com/docs/concepts/execution-policies.md).

For design advice or a general plan, stop here. Aim for one short paragraph including checks. Give the simplest design, deciding fact, tradeoff, material assumptions and what would change your choice. [Cover each distinct risk](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md) with a concrete action and observable result. Omit setup details.

## Plan the implementation

Separate specifications from implementations. Propose the specification for one action using [Application composition](https://the-stack.urbanfaubion.com/docs/concepts/application-composition.md). Show success and failure. Resolve consequential product questions.

Only for an explicit implementation plan or build, identify the destination, files, dependencies, commands and side effects. Stop here for a plan.

## Create the workspace

Keep this skill outside the target. Inspect the Git root, status, tracked files and hidden entries. For a missing directory check its parents first. Stop on existing projects, missing tracked files, nested workspaces or ambiguous links. Never clear a directory.

Require explicit approval covering the destination, writes and installs. Reuse prior approval. Immediately before writing, run `node /absolute/path/to/stack-setup/scripts/inspect.mjs` in the target and verify its printed path, including after directory creation. Preserve metadata and instructions. Create files exclusively. Stop on symlinks or collisions. Inspect interrupted work before resuming.

1. Follow [pnpm](https://the-stack.urbanfaubion.com/docs/references/technologies/pnpm.md) for version selection, ownership and frozen installs. The [snapshot](assets/defaults/versions.json) records tested versions.
2. Adapt [changeset.json](assets/defaults/changeset.json) into `.changeset/config.json` per [Changesets](https://the-stack.urbanfaubion.com/docs/references/technologies/changesets.md). Copy the other six [defaults](assets/defaults) unchanged into `tooling/defaults/`, stripping only the final `.txt` from `.ts.txt` names.
3. Extend the tsconfig and re-export the formatter and [Oxlint defaults](assets/defaults/oxlint.ts.txt) from the root configs. The defaults allow unstable and experimental Effect APIs without warnings.
4. Spread `testDefaults` into the Node options for [Vitest](https://the-stack.urbanfaubion.com/docs/references/technologies/vitest.md). Choose runtime types and test projects locally. In each package whose tests run Effect programs, declare `@effect/vitest` and `vitest` in `devDependencies`. Use `it.effect` from `@effect/vitest` and return the Effect so the runner manages its scope. Use `it.live` when the test needs real time and plain Vitest for pure assertions.
5. Configure [checks](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md), [compiler and lint compatibility](https://the-stack.urbanfaubion.com/docs/references/technologies/tsrs.md) and [hooks](https://the-stack.urbanfaubion.com/docs/references/technologies/lefthook.md) before installing. Ignore secrets, local data and generated files. Leave remotes, releases and existing user data untouched.

## Build and verify

Deliver requested behavior. For a scaffold, verify runnable entry points and name deferred features. Consult [SQLite](https://the-stack.urbanfaubion.com/docs/references/technologies/sqlite.md) for local transactions, [Effect UI](https://the-stack.urbanfaubion.com/docs/concepts/effect-ui-integration.md) for interactions and [agent workflows](https://the-stack.urbanfaubion.com/docs/concepts/agent-workflows.md) for agent actions.

Exercise real interfaces with disposable data. Interrupt shared work and check each participant’s view. Run `pnpm check`, review repairs and rerun after fixes. Stop test processes. Document startup and storage. Report evidence, gaps, hook status and risks.

[The Stack Mono](https://github.com/urban/the-stack-mono) is an optional [case study](https://the-stack.urbanfaubion.com/docs/concepts/local-first-application.md).
