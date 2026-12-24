---
name: stack-update
description: Update all workspace dependencies and refresh the local Effect checkout, or review Stack standards and compatibility.
---

# Update a Stack project

Start read-only. A full update covers standards, all workspace dependencies and the local Effect checkout. Respect narrower requests. Read project instructions and the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Check local changes. Use matching local guidance when available. Defer decisions missing required evidence.

## Check standards

Follow the [changelog](https://the-stack.urbanfaubion.com/docs/references/changelog.md) for the review range and open exceptions. Verify behavior even when IDs match. [The Stack Mono](https://github.com/urban/the-stack-mono) is a [case study](https://the-stack.urbanfaubion.com/docs/concepts/local-first-application.md). Only report differences that affect a standard or user guarantee.

Separate specifications from implementations. Audit the specification against [callers and tests](https://the-stack.urbanfaubion.com/docs/concepts/application-composition.md). Compare permissions, data, failures and services before and after.

For changed guarantees, [reassess the affected tests](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md#when-can-a-test-be-retired). Close new gaps and identify redundant cases only when the remaining checks still catch the relevant mistakes.

- Check [offline work and competing writers](https://the-stack.urbanfaubion.com/docs/concepts/local-and-distributed.md), older clients and [retry safety after a lost reply](https://the-stack.urbanfaubion.com/docs/concepts/execution-policies.md) even when types match.
- Review [interaction state](https://the-stack.urbanfaubion.com/docs/concepts/effect-ui-integration.md) or [approval and recovery](https://the-stack.urbanfaubion.com/docs/concepts/agent-workflows.md) when affected.

## Check dependencies

Inventory the root and every workspace manifest, including tools, optional dependencies, aliases and required peers. Trace imports through catalogs, overrides and lockfiles. Include pnpm, runtime and CI. Preserve intentional ranges, local links and vendored or Git sources.

Use dated release evidence, official migration guidance, [pnpm eligibility](https://the-stack.urbanfaubion.com/docs/references/technologies/pnpm.md) and [compiler compatibility](https://the-stack.urbanfaubion.com/docs/references/technologies/tsrs.md). Compare declared, resolved, latest stable and proposed versions, including unchanged packages. Leave unverifiable groups pending.

## Check the evidence

In a review, inspect existing evidence and flag gaps without starting services. For approved changes, verify the applicable checks in the project gate and CI against the upgraded version. Exercise affected callers with disposable data.

- For unfamiliar APIs, consult the [installed Effect guidance, source and tests](https://the-stack.urbanfaubion.com/docs/references/technologies/effect.md#check-the-installed-version). Cite the resolved version, paths and behavior.
- For backend operations, set up a disposable trace store. Verify raw OTLP export and independently retrieve a success and expected failure from [Maple Local](https://the-stack.urbanfaubion.com/docs/references/technologies/maple.md#verify-the-trace). Report trace IDs, span relationships, statuses and sensitive data checks.
- For Effect UI changes, enable the development inspector and reproduce the interaction in [Effect UI DevTools](https://the-stack.urbanfaubion.com/docs/concepts/effect-ui-integration.md#inspect-an-interaction). Report the route or case, actions, Messages, Model changes, Command outcomes and visible result.

[Missing evidence blocks completion](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md#require-evidence-for-the-changed-action). Report any gap in a review. Skip runtime tools for static pages and pure libraries.

## Give the decision

Give the verdict once. For a review, answer briefly with the decisive local evidence, consequence and what would change the choice. Flag material gaps and a check that resolves them. Distinguish documented claims from verified behavior. Stop without a rollout plan. Save a record only on request.

## Plan or apply

For a requested change, separate standards fixes from upgrade groups. List only affected files, consumers, risks, prerequisites, checks and rollback. Stop after a requested plan.

Require explicit approval before edits, installs or checks that write. Reuse approval within scope. Package approval excludes restructuring, data migration, releases and remote changes. Before storage changes follow [Change stored data safely](https://the-stack.urbanfaubion.com/docs/concepts/application-composition.md#change-stored-data-safely).

Record a baseline before applying changes. For an approved full update, upgrade all dependencies to the newest eligible compatible releases across the root and every workspace. Apply the selected versions to catalogs and manifests, refresh transitive resolutions in the lockfile with pnpm and explain any holdbacks. Refresh Effect even if every package is current.

Add `/.agents/context/repos/` to the root `.gitignore` if needed. From the project root run `node /absolute/path/to/stack-update/scripts/sync-effect.mjs` using [this skill’s helper](scripts/sync-effect.mjs). The helper clones or refreshes the latest Effect commit at depth one. Report the commit or any refresh failure.

Merge this section into the root `AGENTS.md`, preserving existing instructions.

```md
## Effect

When writing Effect code, inspect `.agents/context/repos/effect/` for idiomatic usage, tests, module structure and API design. Treat `.agents/context/repos/effect/LLMS.md` as authoritative for Effect patterns. Verify API availability against the installed version.
```

Protect local edits, live data, installed skills, [release controls](https://the-stack.urbanfaubion.com/docs/references/technologies/changesets.md) and [hooks](https://the-stack.urbanfaubion.com/docs/references/technologies/lefthook.md). Apply groups independently. Inspect lockfile changes and verify a frozen install. Test success and failure through actual callers with disposable data. Run [project checks](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md), review repairs and stop dependent work on failure. Report the reviewed ID, versions, evidence and remaining risks.
