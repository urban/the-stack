---
title: Technology catalog
description: Which tools belong in every project and which depend on the work?
section: References
order: 0
---

Start with strict TypeScript, Effect, pnpm workspaces, Changesets and the [project checks](/docs/concepts/automated-checks#one-command-owns-the-feedback-loop). Use Effect UI for frontends and SQLite through Effect SQL by default for local transactions. A CLI may need neither.

Choose other tools by [responsibility](/docs/concepts/application-composition). A network boundary, a second writer or an operation that outlives a process each needs its own justification.

::TechnologyCatalog

## Implementation and compatibility

[The Stack Mono](https://github.com/urban/the-stack-mono) demonstrates [one combination](/docs/concepts/local-first-application). Follow the [version selection rules](/docs/references/technologies/pnpm#select-the-newest-eligible-releases) for your project. Check module stability separately from package versions. Effect UI and some SQL and testing APIs can change even in stable releases.
