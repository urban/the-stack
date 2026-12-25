---
title: Stack changelog
description: Find the standards that changed and decide which ones affect your project.
section: References
order: 2
---

Each ID records a revision of the guide. A new example or an editorial change can produce an ID. Read the current rule before proposing changes. Project releases use [Changesets](/docs/references/technologies/changesets) separately.

## Review your project

1. Find the last reviewed ID and open exceptions. Read later entries oldest first. If the ID is unknown, review all applicable guidance.
2. Check one operation, its callers, data and tests against the current standard even if the IDs match. A different layout alone needs no migration.
3. Separate required fixes, deliberate exceptions, optional improvements and missing evidence. For each change describe risk, verification and rollback. Get approval before changes and reuse existing approval in scope.

[stack-update](/docs/skills#update-a-stack-project) can do this review. Keep unresolved items with the ID if you record it.

## Before the first revision

### Lint configuration

The Stack moved from a vendored plugin to Cloudflare and Effect presets with explicit safety rules. Keep older protections until the [replacement checks](/docs/references/technologies/anti-slop) catch representative errors.

### Shared host configuration

When hosts share configuration and providers, consider extracting the common wiring. [The Notes example](/docs/concepts/local-first-application#choose-workspaces-from-requirements) uses a host package. A single CLI can keep its wiring local.

## Current standards to check

Review [durability, availability and coordination](/docs/concepts/local-and-distributed#decide-what-can-finish-offline) separately. Check [each risk](/docs/concepts/automated-checks#what-could-go-wrong) before enabling retries. New workspaces follow [Effect’s release model](/docs/references/technologies/changesets#choose-what-gets-a-version). Keep existing release controls.
