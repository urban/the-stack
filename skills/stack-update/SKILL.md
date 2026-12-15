---
name: stack-update
description: Audit an existing Stack project against current standards and dependencies. Use when reviewing Stack changes, checking alignment, planning upgrades, or applying approved updates.
---

# Update a Stack project

Start with a read-only audit. A general Stack update covers both standards and dependencies. Respect a narrower request such as a standards review, a named dependency or a compatibility question. Report unrelated risks separately. Leave installed skill files alone.

Check Git status and local customizations. Read project instructions and the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Resolve relative links against the site. An equivalent local build is fine. Until approval, keep findings in the conversation. Do not write a report, edit files, install, regenerate a lockfile, run fixers or invoke commands that may change the project, including `pnpm check`.

## Compare standards with the project

1. Read the [Stack changelog](https://the-stack.urbanfaubion.com/docs/references/changelog.md). Identify the latest entry and look for a previously reviewed ID and unresolved exceptions in project documentation or the user's context. Never infer a review from dependency versions, file dates or Git activity.
2. If the ID is known, review subsequent entries oldest first and revisit deferred work. If it is absent or unrecognized, audit the full applicable baseline. Check the current linked guidance even when the IDs match. A prior review cannot rule out drift. If the log or required guidance is unavailable, report the gap, continue independent read-only checks and withhold affected changes.
3. Compare the current principles, project structure, host and service boundaries, technology choices and verification requirements with the implementation. Trace a representative operation through its callers, rules, provider wiring and tests. Check actual workspace configuration, scripts, hooks and CI. Use schemas and migrations to understand persistence. Leave live records and unrelated files unread.
4. For each finding, cite the change ID or current rule, local evidence and consequence. Distinguish verified alignment, required changes, intentional exceptions, optional improvements, inapplicable guidance and unknowns. Treat a reference layout as an example unless the standard requires it. For a named upgrade, limit this review to relevant guidance and consumers.

For applicable areas, follow the pnpm, Changesets, SQLite and local-first references. Assess code and existing tests read-only. Exercise behavior only during authorized verification.

- Check pnpm's default catalog for exact external pins, `catalog:` in consuming manifests and `workspace:*` internally. Verify runtime dependencies by importer, test and build dependencies and needed peers by consumer, and shared tools at root. Check root `@changesets/cli` in `devDependencies`, private SemVer versions, `.changeset/config.json`, integration branch and release instructions. Preserve existing release controls and pending entries. The standards changelog is independent. Do not run versioning or publication as part of this work.
- Check that each distinct domain intent has a named, independently callable Effect with the narrowest accurate input, success, error and service requirements. Prefer separate capability methods and internal RPC operations when guarantees, requirements or failures differ. Compose shared validation, audit and transaction logic. Keep tagged unions for UI messages, state transitions, events and queued, synchronized or replayed commands. Dispatch commands to named operations. For shared behavior, trace each CLI command and RPC handler to the same named core operation. Check that RPC schemas expose only reachable failures. All notes operations can fail on storage. Only create and rename can reject an invalid title. Only rename and requested delete can report a missing note or revision conflict. Flag a generic change operation or broad failure union. Preserve existing client compatibility within the approved scope.
- For every SQLite schema, trace Effect SQL `Migrator.fromRecord` with append-only numbered migrations through awaited `SqliteMigrator.run` before readiness. Flag custom `PRAGMA user_version` histories. Require explicit migration approval, verified backup and tested recovery before changing existing data. Rehearse reconciliation on disposable copies. Verify fresh initialization, seeded upgrades preserving records and events, reopening without replay and failure blocking readiness.
- For equivalent notes requirements, compare separate named core operations, trimmed titles of 1–120 UTF-16 code units including internal newlines, atomic revision checks and `note_events(note_id, revision, title)` writes. Check rollback, conflict and draft recovery. Follow the site's delete event rules only for requested deletion support. Preserve earlier events.

## Check dependencies in scope

- Inspect root and workspace manifests, lockfiles, catalogs, overrides, runtime pins and CI. List unchanged packages too. Include all dependency fields, development tools and transitive constraints for a full audit. For named packages include required companions. Preserve aliases, peer ranges, workspace links, local files, Git references and vendored code.
- Resolve registry aliases to their actual packages. Compare declared, resolved, latest stable and proposed versions with dated evidence. Check exact manifests, release channels, engines, peers and official migration guidance. For npm, use read-only queries such as `pnpm view <package> dist-tags --json` and `pnpm view <package>@<version> engines peerDependencies peerDependenciesMeta deprecated --json`.
- Resolve Effect and affected adapters together. Check compiler, TSRS backend, Effect wrapper, Oxlint and preset compatibility when tooling changes. Revalidate prerelease exceptions. Explain blockers and when to revisit them. Leave unverified groups pending. Never force peers or blanket-override transitive versions.

## Present a plan and obtain approval

Report the review range, evidence, open exceptions and any limits on coverage. If no action is warranted, say so and stop. Otherwise separate standards changes from dependency groups, identify prerequisites and order the smallest independently verifiable steps. For each step specify affected files and consumers, behavior and data to preserve, risks, verification and rollback. Include backup and recovery for data changes.

For audit-only or plan-only requests, return the findings and plan without applying changes. Otherwise ask which steps the user approves and wait unless explicit approval already covers those exact changes. Invoking the skill or asking to “update the stack” alone is not approval. Package approval does not authorize restructuring. If the scope, risk or required exceptions change, ask again for the affected work only.

## Apply and verify approved steps

1. Recheck the target and plan for intervening changes. Protect local edits and record baseline results. Apply only approved steps. Keep existing entry points working and preserve local rules until replacements prove equivalent coverage.
2. For package changes, use the pinned manager, exact direct installation pins and intentional peer ranges. Regenerate the lockfile with the pinned manager. Review aliases, catalogs, runtime pins and lockfile churn and verify a frozen install. For compiler and lint changes, check actual versions, full program coverage, rejecting examples and valid corrections.
3. Exercise affected contracts and behavior with disposable data. Run the project checks, review automatic edits and preserve diagnostics. Stop dependent steps on failure and explain recovery without resetting unrelated work.
4. Report the reviewed ID, actual changes, final declared and resolved versions, checks, remaining exceptions and deferred groups. Distinguish review from verified implementation. Only write a review record if approved. Keep open items with the ID so the next audit revisits them.
