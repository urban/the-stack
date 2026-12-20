---
name: stack-adopt
description: Assess an existing project for adoption of The Stack. Use when comparing its architecture and tooling with the guide, planning a migration, or applying approved migration steps.
---

# Adopt The Stack

An assessment is a complete outcome. A request to assess, compare or plan does not authorize edits. Limit migrations to the requested scope. A dependency refresh alone does not require migration.

## Inspect without changing the target

Read project instructions and the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Read the [Stack changelog](https://the-stack.urbanfaubion.com/docs/references/changelog.md) and revisit open exceptions. Check current guidance even if the project records the latest ID. Follow the guide's principles, architecture, technology and checks links relative to the site, or read the same pages from a local build. Use existing tests and documented interfaces to establish expected behavior. Flag anything that needs a runtime check after approval. If required guidance is missing, report the gap and withhold dependent changes.

Inspect Git status, local customizations, workspaces, manifests, lockfiles, runtime and compiler pins, scripts, CI, hooks and tests. Do not install, move files, run fixers or run a check that writes during inspection. Trace a representative user action through the source from each affected entry point to persistence or output. Identify public contracts, permissions, existing data formats and failure cases. Use schemas and migrations to understand data formats. Leave unrelated files and live records unread.

Classify differences as required changes, deliberate exceptions or optional improvements. Use strict TypeScript, Effect, pnpm workspaces and the documented checks as the baseline. Select additional tools by responsibility. Preserve unrelated applications, websites and published interfaces. A missing web host, database or extra package alone is not a defect. Explain how each proposed change addresses a requirement or observed gap. Keep optional improvements separate.

## Separate specifications from implementations

Compare the specification before and after each migration step. Recover the existing inputs, outcomes, typed failures, required services, permissions and data disclosures from callers, storage and tests. Plan one complete path through the new contract. Preserve existing wire and stored values where valid and flag any newly rejected values before rollout. Show a success and a failure to run on both paths after approval.

- Require branded domain types for distinct IDs, units and validated values. Decode unknown values with Schema. Reject casts that manufacture a brand or hide a failure. In Notes require `NoteId`, `NoteRevision` and `NoteTitle` at the store. Keep drafts as strings until core validates them. Check both incompatible assignments and invalid runtime input.
- Check [execution policies](https://the-stack.urbanfaubion.com/docs/concepts/execution-policies.md) even with unchanged types. Keep Effects lazy and shared clients scoped. Specify retryable failures, total attempts, delay, deadline, fallback eligibility, cancellation and bounded concurrency. For HTTP distinguish status, body parsing and Schema errors. State which per-item failures preserve partial results. A lost reply after commit requires reconciliation before replay.
- For [durable agent workflows](https://the-stack.urbanfaubion.com/docs/concepts/agent-workflows.md), expose narrow tools over Effect Cluster when persistence is required. Bind a human decision to the exact proposal, reviewer, revision and expiry with `DurableDeferred`. Keep completion tokens and decision authority outside agent tools. Include restart, decline, expiry, duplicate and stale-decision cases. Ordinary Notes hosts need no runner.

## Compare applicable standards

Use the site's pnpm, Changesets, SQLite and local-first references. Use [The Stack Mono](https://github.com/urban/the-stack-mono) as an optional example of the Notes layout. No Mono checkout is required. During assessment inspect code and test coverage only. Run checks for approved steps during verification.

- Follow the site's pnpm selection rules for each in-scope choice. At one UTC cutoff verify the newest eligible stable pnpm and direct dependencies, including tools, from registry versions, tags, publication times and exact manifests. Check deprecation, engines, peers, matching Effect releases and the published `@effect/tsgo` Oxlint and TSRS support table. Respect pnpm’s effective release age (24 hours in the reference) without lowering it or adding exclusions. Record evidence, skipped versions and the supported TSRS prerelease exception when needed. Never default to the host manager or Mono pins. Leave unverified selections pending. For approved changes pin the exact manager and catalog, verify the active manager and frozen lockfile.
- For equivalent six-workspace notes use the site's **Shared notes dependency map**. Keep `@types/node` root-only. Root integration tests consume core and Effect, boundary checks use YAML, and root dev runs Vite with the server. Web dev uses Vite, host's port export, DevTools and its Node peer. Keep Vitest in web, SQLite and core, with `@effect/vitest` in core. Check local imports, peers and scripts, flag unused declarations and justify differences by actual requirements.

- Check pnpm's default catalog for exact external pins, `catalog:` in consuming manifests and `workspace:*` internally. Verify runtime dependencies by importer, test and build dependencies and needed peers by consumer, and shared tools at root. Check root `@changesets/cli` in `devDependencies`, private SemVer versions, `.changeset/config.json`, integration branch and release instructions. Preserve existing release controls and pending entries. The standards changelog is independent. Do not run versioning or publication as part of this work.
- Check that each distinct domain intent has a named, independently callable Effect with the narrowest accurate input, success, error and service requirements. Prefer separate capability methods and internal RPC operations when guarantees, requirements or failures differ. Compose shared validation, audit and transaction logic. Keep tagged unions for UI messages, state transitions, events and queued, synchronized or replayed commands. Dispatch commands to named operations. For shared behavior, trace each CLI command and RPC handler to the same named core operation. Check that RPC schemas expose only reachable failures. All notes operations can fail on storage. Only create and rename can reject an invalid title. Only rename and requested delete can report a missing note or revision conflict. Flag a generic change operation or broad failure union. Preserve existing client compatibility within the approved scope.
- For every SQLite schema, trace Effect SQL `Migrator.fromRecord` with append-only numbered migrations through awaited `SqliteMigrator.run` before readiness. Flag custom `PRAGMA user_version` histories. Require explicit migration approval, verified backup and tested recovery before changing existing data. Rehearse reconciliation on disposable copies. Verify fresh initialization, seeded upgrades preserving records and events, reopening without replay and failure blocking readiness.
- For equivalent notes requirements, compare separate named core operations, trimmed titles of 1–120 UTF-16 code units including internal newlines, atomic revision checks and `note_events(note_id, revision, title)` writes. Check rollback, conflict and draft recovery. Follow the site's delete event rules only for requested deletion support. Preserve earlier events.

## Propose the smallest useful migration

For each step, state the user-visible behavior to preserve, affected files and consumers, required tool changes, risks, verification and rollback. Include only dependency changes needed for that step. Check actual package peers, engines, migration guidance and compiler support. Surface prereleases and local rule conflicts. Keep existing checks until replacements demonstrate the same relevant coverage.

For example, record the behavior of a CLI reading a seeded database. Move one operation behind a typed contract, keep the existing command and storage format, and run it against the same fixture. Separate storage migrations from code moves. For data changes specify backup, restore, and recovery from interruption before executing.

Keep the plan in the conversation. If the project already meets the requested baseline, report that outcome and stop. For assessment or planning alone, stop after the report. Otherwise ask which steps the user approves and wait before any modification, including saving the plan. Reuse explicit approval for the same steps. Invoking the skill alone grants no approval. Ask again for material changes to scope or risk.

## Apply and verify

1. Record the existing baseline after approval. Protect uncommitted work and use disposable data for migration checks. Never reset the user's checkout.
2. Apply one approved step at a time. Keep affected entry points runnable. Merge configuration and preserve local rules, hooks and exclusions. Replace displaced paths only after verifying callers. Do not turn migration into a general upgrade or feature rewrite.
3. Check affected contracts, data, error behavior and runtime wiring. For tool changes verify a frozen install, actual compiler coverage, one rejected mistake and its valid correction. Run the target's full check for shared changes and before handoff. Inspect automatic edits and stop on unexplained regressions.
4. Lead with the preserved or changed specification and link affected callers, tests and remaining implementation risks. Report the reviewed ID, changes, evidence, unresolved gaps, exceptions and the next viable step. Distinguish pre-existing failures from untested behavior. Never claim full alignment after a partial migration.
