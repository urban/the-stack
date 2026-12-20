---
name: stack-setup
description: Use when starting a new TypeScript and Effect application with The Stack in an empty directory. Build and verify the requested product, or limit work to a plan or scaffold on request.
---

# Set up a project

The user defines the product. The Stack supplies the architecture. By default, deliver the requested working behavior across all requested interfaces. Keep this complete skill folder outside the target and resolve bundled paths relative to this file.

## Establish the scope

- Read the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Follow its links to Application composition, A local-first application, Checks and feedback, the relevant technology pages and Effect UI for browser work. Resolve relative links against the site. A matching local build or pinned copy of these pages works too. If required policy is unavailable or materially conflicts with the toolchain, stay read-only and identify the gap. [The Stack Mono](https://github.com/urban/the-stack-mono) is the public Notes reference. Use the bundled defaults for setup. No sibling checkout or other skill is required.
- Read the target's instructions, inspect hidden entries, Git root, tracked files and working state. In the intended directory run `node /absolute/path/to/stack-setup/scripts/inspect.mjs` using the bundled [read-only check](scripts/inspect.mjs). Compare the printed real path with the intended target. For a missing directory, inspect its parents and intended location first. Reject ambiguous links, an existing project (including tracked files missing from disk), or a nested pnpm workspace. Recommend adoption for existing code. Never clear a directory to qualify.
- Recover the name, user actions, interfaces, data lifetime, sharing, failure behavior and acceptance examples from the request and available context. Ask only about unresolved choices that materially change the product. For example, should edits survive closing the app or appear in another interface? Infer routine details and state assumptions.

## Separate specifications from implementations

Propose the specification before choosing implementations. For each shared operation give the arguments, success, typed failures, required services and caller permissions. Show what gets stored or disclosed, including error fields and history. Include one accepted and one failed example. Use the same declarations for the implementation and its checks. Record this review practice in the project's agent instructions when creating them.

- Require branded domain types for distinct IDs, units and validated values. Decode unknown values with Schema. Reject casts that manufacture a brand or hide a failure. In Notes require `NoteId`, `NoteRevision` and `NoteTitle` at the store. Keep drafts as strings until core validates them. Check both incompatible assignments and invalid runtime input.
- Check [execution policies](https://the-stack.urbanfaubion.com/docs/concepts/execution-policies.md) even with unchanged types. Keep Effects lazy and shared clients scoped. Specify retryable failures, total attempts, delay, deadline, fallback eligibility, cancellation and bounded concurrency. For HTTP distinguish status, body parsing and Schema errors. State which per-item failures preserve partial results. A lost reply after commit requires reconciliation before replay.
- For [durable agent workflows](https://the-stack.urbanfaubion.com/docs/concepts/agent-workflows.md), expose narrow tools over Effect Cluster when persistence is required. Bind a human decision to the exact proposal, reviewer, revision and expiry with `DurableDeferred`. Keep completion tokens and decision authority outside agent tools. Include restart, decline, expiry, duplicate and stale-decision cases. Ordinary Notes hosts need no runner.

## Plan and honor authorization

Map each requested behavior to its owners and checks using the site's local-first layout. Include shared operations, boundaries, live providers, lifecycle, tests and runtime evidence. Omit unused responsibilities. A CLI with persistent records needs a file and migrations. A browser sharing those records also needs a Node RPC server. A browser-only calculator needs neither.

Give a concise plan with the destination, layout, dependencies, commands, side effects and observable acceptance criteria. Review the [tested pins](assets/defaults/versions.json), Node and pnpm compatibility, TSRS prerelease exception and unstable Effect APIs. Use the matching Effect release for its adapters and `@effect/vitest`. For browser tests plan compatible versions of `@vitest/browser-playwright`, Vitest, Playwright and Chromium. Verify peer ranges and supported exports before relying on them.

- Follow the site's pnpm selection rules for each in-scope choice. At one UTC cutoff verify the newest eligible stable pnpm and direct dependencies, including tools, from registry versions, tags, publication times and exact manifests. Check deprecation, engines, peers, matching Effect releases and the published `@effect/tsgo` Oxlint and TSRS support table. Respect pnpm’s effective release age (24 hours in the reference) without lowering it or adding exclusions. Record evidence, skipped versions and the supported TSRS prerelease exception when needed. Never default to the host manager or Mono pins. Leave unverified selections pending. For approved changes pin the exact manager and catalog, verify the active manager and frozen lockfile.
- For equivalent six-workspace notes use the site's **Shared notes dependency map**. Keep `@types/node` root-only. Root integration tests consume core and Effect, boundary checks use YAML, and root dev runs Vite with the server. Web dev uses Vite, host's port export, DevTools and its Node peer. Keep Vitest in web, SQLite and core, with `@effect/vitest` in core. Check local imports, peers and scripts, flag unused declarations and justify differences by actual requirements.

- **Plan or preview only** means stop here without creating files, installing anything or changing Git state.
- **Scaffold only** means produce and verify runnable entrypoints, wiring and tools in the agreed scope. Identify deferred product behavior.
- **Implementation** includes the requested capabilities and verification.

For both scaffold and implementation, if the user has explicitly authorized writes for this destination and scope, proceed. Otherwise ask for explicit approval before creating the directory, writing or installing. Ask again only for consequential changes outside that authorization.

## Build in place

1. Run the read-only check again immediately before first file creation, including in a newly created directory. Stop on failure or a changed target. Preserve instructions and metadata, including during automatic formatting. Use exclusive creation for new files, avoid symlink traversal and stop on collisions. Never regenerate over partial work. After an interruption inspect the diff and resume only confirmed, authorized work in place.
2. Use the [portable Mono defaults](assets/defaults) as described below. Set up a private ESM pnpm workspace with local `workspace:*` dependencies, explicit package exports, pinned tools, a lockfile and ignored data, secrets, build and dependency outputs. Wire the root scripts and boundary checks from the site. Configure Lefthook to run `pnpm check` with partial staging preserved. Set the `lefthook` entry under `allowBuilds` to `false` in `pnpm-workspace.yaml` and omit automatic hook installation, including prepare scripts. Do not approve optional dependency skills.
3. Check the active pnpm version against the manifest. Run `pnpm install`, inspect the result and run `pnpm install --frozen-lockfile`. On failure stop dependent steps, fix the cause and retry the failed phase. Keep existing hooks intact. Run `pnpm exec lefthook install` only if authorized, `git rev-parse --show-toplevel` resolves to the target, `git config --get core.hooksPath` shows no custom path and existing hooks do not conflict. Never publish, create a remote or change repository visibility as part of setup.
4. Implement the behavior through real entrypoints. Share rules and typed failures, wire scoped providers, complete migrations before readiness and handle recovery. Write capability and integration tests alongside each feature. Use controlled external dependencies only for guarantees they preserve. Keep setup guidance, run commands, local configuration and data paths in the project README.

### Consume the defaults

Every project, including a single CLI, uses the pnpm and Changesets technology references. After the destination check, consume all seven bundled files.

- Copy [changeset.json](assets/defaults/changeset.json) to `.changeset/config.json`. Match `baseBranch` to the integration branch. Keep private versioning enabled, tagging and automatic commits off. Give the root and every app and package a unique name and private SemVer version such as `0.1.0`. Include `@changesets/cli` in root `devDependencies`. Document `pnpm changeset`, `pnpm changeset status` and the separately authorized `pnpm changeset version` release step. Keep package changelogs separate from the site's standards history. Setup does not release anything.
- Copy the other six files into a new `tooling/defaults/` directory, removing the packaging suffix `.txt` from the three `.ts.txt` files. Preserve their bytes, license and revision. Keep project choices in root wrappers.
- Use `versions.json` as a compatibility reference. Put exact external pins for only the dependencies needed in the default `catalog` in `pnpm-workspace.yaml`. Reference each with `"catalog:"` in every consuming manifest. Link internal packages with `"workspace:*"`. Declare runtime imports in each importer's `dependencies`, test and build imports and their required peers in the consumer's `devDependencies`, and shared tools and root tests at root. For example, core tests using `@effect/vitest` also need Vitest there. For shared notes, match the site's map exactly, including root `dev`, `notes`, `server`, `build` and `workbench`, web `dev` and `build`, and the isolated host `./port` export. Check imports including tests and configs against local declarations.

- Extend `./tooling/defaults/tsconfig.json` in `tsconfig.json`. Set includes, libs and types for each runtime locally.
- In `oxfmt.config.ts` and `oxlint.config.ts`, re-export the corresponding default, for example `export { default } from "./tooling/defaults/oxlint.ts";`. For extra generated paths spread the imported config and append to its existing ignore patterns. Install both Cloudflare and Effect presets and use the site's patched type-aware lint command with the pinned TSRS version.
- Import `testDefaults` from `./tooling/defaults/vitest.ts` in `vitest.config.ts`. Spread it into Node test options. Choose globs, browser projects, providers, proxy and setup locally. Keep scripts, workspace membership and hooks outside the defaults.

### Define operations

Give each distinct domain intent a named, independently callable Effect with the narrowest accurate input, success, error and service requirements. Prefer separate capability methods and internal RPC operations when guarantees, requirements or failures differ. Compose shared validation, audit and transaction logic. Keep tagged unions for UI messages, state transitions, events and queued, synchronized or replayed commands. Dispatch commands to named operations. For shared behavior, trace each CLI command and RPC handler to the same named core operation. Check that RPC schemas expose only reachable failures. All notes operations can fail on storage. Only create and rename can reject an invalid title. Only rename and requested delete can report a missing note or revision conflict.

### Implement storage when required

For every SQLite schema use Effect SQL `Migrator.fromRecord` in `packages/db-sqlite/src/migrations.ts` with append-only numbered schema Effects. Await `SqliteMigrator.run({ loader: migrations })` in the scoped provider before CLI work or server readiness. Never use a custom `PRAGMA user_version` loop. Test fresh file initialization, upgrade from a seeded prior schema preserving data and events, reopening without replay, and migration failure blocking readiness. For an initial single migration, exercise upgrade with a test-only next migration. Never migrate existing user data as part of new setup.

For equivalent notes requirements, follow the site's notes contract. Expose separate `createNote`, `listNotes` and `renameNote` core operations. Trim surrounding whitespace and reject titles outside 1–120 UTF-16 code units. Preserve internal newlines. Create at revision 1, check expected revisions atomically and append one `note_events(note_id, revision, title)` row per mutation in the same transaction. Test stale writes, draft retention and rollback on event failure. Use Mono's numbered notes and event index migrations. Only if requested, add `deleteNote` and atomically append a delete event with next revision and last title while removing the active note and retaining history.

## Prove the result

For web tests install Chromium with `pnpm exec playwright install chromium` if needed. Run focused tests and the complete `pnpm check`, including the production build for web. Review automatic edits, repair failures and rerun. Never bypass checks, hooks or diagnostics. Exercise the actual commands and browser flows on disposable data, including expected failures. For shared storage, write through one interface, read and change through the other, then restart and verify persisted results. Inspect emitted traces for backend operations. Shut down test processes and release resources.

Lead with the delivered specification, affected callers and evidence, including any policy or data changes from the plan. Identify guarantees needing human inspection. Report commands to run and verify the product, what worked, evidence for each acceptance example, toolchain exceptions, hook status, any deviations and unverified behavior. Distinguish a passing build or smoke check from tested product behavior. Incorporate feedback within scope and rerun affected checks.
