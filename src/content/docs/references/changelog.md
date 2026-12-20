---
title: Stack changelog
description: Changes to The Stack’s standards, which projects they affect, and how to verify an update.
section: References
order: 2
---

Use this log to find changes since your last review. Each entry identifies a revision of the standards. Changes to wording or metadata can also trigger a review. Check the current rule before proposing a migration. The newest entry appears first. The linked documentation describes the current standard, including any later revisions.

## Review your project

1. **Find your starting point.** Look for the last reviewed ID and any unfinished work in your project's records. Review newer entries in chronological order and revisit open exceptions. If the ID is missing or unfamiliar, review the full current baseline.
2. **Check the implementation.** Compare applicable guidance with actual imports, configuration, scripts and tests. A current lockfile alone cannot establish that the project follows The Stack.
3. **Plan changes.** Separate required fixes, optional improvements and dependency upgrades. Show the evidence, affected files, risks, checks and rollback for each step. Obtain explicit approval before editing, installing or running checks that write files. Reuse approval that covers the work.
4. **Verify the result.** Report the ID reviewed, what passed, what remains open and why. A review can finish with no changes. Keep the ID and any exceptions together if you choose to record them.

For a guided review, use [stack-update](/docs/skills#update-a-stack-project). For an initial migration, use [stack-adopt](/docs/skills#adopt-the-stack).

## Before the first revision

The first recorded revision starts the history. Check these two changes if your project predates it.

### Lint configuration

**Applies to projects using the previous vendored rules.** The reference now extends the Cloudflare Oxlint configuration and the recommended Effect preset with explicit safety rules. The earlier instructions called for a local anti-slop plugin.

Compare the effective configuration for source and test files with the [lint policy](/docs/references/technologies/anti-slop). Preserve local protections until you have evidence that replacements cover them. After approval, verify that the real lint command rejects an unused Effect and a floating promise and accepts their corrections. Check any other rules you intend to retire separately.

### Shared host configuration

**Applies when the CLI and server share service assembly.** The [reference layout](/docs/concepts/local-first-application#use-the-standard-layout) now shows a shared `packages/host` package. Consider extracting duplicated wiring when the hosts share providers. A single CLI can keep its wiring local.

Trace an operation from each host. Verify that the core stays independent of concrete storage and that each host still controls startup and cleanup. A different folder name alone requires no migration.

## Current standards to check

- **Specifications.** Read [the declaration](/docs/concepts/application-composition#write-the-specification-first) independently of the provider. Check branded values, stored data, reachable failures and affected callers. Review [execution policies](/docs/concepts/execution-policies) even if signatures match. For agent tools verify [decision authority and restart behavior](/docs/concepts/agent-workflows).
- **Principles.** Use [Values and principles](/docs/concepts/values-and-principles) to identify what a capability guarantees. Check where invalid inputs are rejected and which writer enforces the rule.
- **Architecture.** Follow one operation through its [contracts and service boundaries](/docs/concepts/application-composition). Check provider selection, failure handling and resource ownership. Compare any browser interactions with [Effect UI integration](/docs/concepts/effect-ui-integration).
- **Tooling and evidence.** Compare the project's responsibilities with the [technology catalog](/docs/references/technologies). Review the actual commands, tests and CI against [Checks and feedback](/docs/concepts/automated-checks). Identify missing evidence separately from observed failures.
