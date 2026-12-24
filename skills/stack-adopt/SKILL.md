---
name: stack-adopt
description: Assess an existing app, plan a reversible migration to The Stack or apply approved steps while preserving behavior and data.
---

# Adopt The Stack

Start read-only. Read project instructions and the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Check local edits, tests and applicable [standards and exceptions](https://the-stack.urbanfaubion.com/docs/references/changelog.md). Use matching local guidance if available. Defer steps missing required evidence.

## Assess one change

Separate specifications from implementations. Compare the specification before and after using [Application composition](https://the-stack.urbanfaubion.com/docs/concepts/application-composition.md). Trace a requested action through affected callers. Check accepted inputs, permissions, disclosures and what survives failure.

Use only the relevant guidance.

- Preserve [offline work](https://the-stack.urbanfaubion.com/docs/concepts/local-and-distributed.md), pending requests and older clients. Check who can accept a write and how to recover after a [lost reply](https://the-stack.urbanfaubion.com/docs/concepts/execution-policies.md).
- Check [drafts and late replies](https://the-stack.urbanfaubion.com/docs/concepts/effect-ui-integration.md) when interactions change. For [pending approvals](https://the-stack.urbanfaubion.com/docs/concepts/agent-workflows.md), verify what was authorized, who may deliver it and how to recover after restart.
- Before recommending data conversion, follow [Change stored data safely](https://the-stack.urbanfaubion.com/docs/concepts/application-composition.md#change-stored-data-safely). Surface recovery requirements and separate migration approval.

Keep working designs. [The Stack Mono](https://github.com/urban/the-stack-mono) is a [case study](https://the-stack.urbanfaubion.com/docs/concepts/local-first-application.md). A different layout alone needs no migration.

## Check the evidence

When a new guarantee replaces a check, [compare the failures each catches](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md#when-can-a-test-be-retired). Identify surviving evidence and follow the last use through fixtures and helpers.

During assessment, flag missing evidence without running services. For an approved migration, add the applicable checks to the project gate and CI. Exercise both paths on disposable data.

- For unfamiliar APIs, consult the [installed Effect guidance, source and tests](https://the-stack.urbanfaubion.com/docs/references/technologies/effect.md#check-the-installed-version). Cite the resolved version, paths and behavior.
- For backend operations, set up a disposable trace store. Verify raw OTLP export and independently retrieve a success and expected failure from [Maple Local](https://the-stack.urbanfaubion.com/docs/references/technologies/maple.md#verify-the-trace). Report trace IDs, span relationships, statuses and sensitive data checks.
- For Effect UI changes, enable the development inspector and reproduce the interaction in [Effect UI DevTools](https://the-stack.urbanfaubion.com/docs/concepts/effect-ui-integration.md#inspect-an-interaction). Report the route or case, actions, Messages, Model changes, Command outcomes and visible result.

[Missing evidence blocks completion](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md#require-evidence-for-the-changed-action). Report any gap in a review. Skip runtime tools for static pages and pure libraries.

For assessment only, give one brief verdict with local evidence, user impact and a concrete failure check. Explain what would change the decision. Flag material gaps. Stop without a rollout plan.

## Plan or apply

For a requested migration, choose the smallest reversible step. Distinguish required fixes from optional work. Name affected files, tradeoffs, success and failure checks, and rollback. Check [pnpm](https://the-stack.urbanfaubion.com/docs/references/technologies/pnpm.md), [Changesets](https://the-stack.urbanfaubion.com/docs/references/technologies/changesets.md) and [hooks](https://the-stack.urbanfaubion.com/docs/references/technologies/lefthook.md) for tooling changes. Stop for plan-only requests. Include the Effect reference refresh in an adoption even if the application needs no migration.

Require explicit approval for each step before edits, installs or checks that write. Reuse approval within scope. Reassess changed risks. Protect local edits, live records and unrelated work.

Add `/.agents/context/repos/` to the root `.gitignore` if needed. From the project root run `node /absolute/path/to/stack-adopt/scripts/sync-effect.mjs` using [this skill’s helper](scripts/sync-effect.mjs). The helper clones or refreshes the latest Effect commit at depth one. Report the commit or any refresh failure.

Merge this section into the root `AGENTS.md`, preserving existing instructions.

```md
## Effect

When writing Effect code, inspect `.agents/context/repos/effect/` for idiomatic usage, tests, module structure and API design. Treat `.agents/context/repos/effect/LLMS.md` as authoritative for Effect patterns. Verify API availability against the installed version.
```

Compare both paths on disposable data. Keep existing callers and checks until replacements pass. Run [project checks](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md), inspect repairs and stop dependent work on regressions. Report the reviewed ID, changed behavior, evidence and remaining risks. Leave releases and remote settings alone.
