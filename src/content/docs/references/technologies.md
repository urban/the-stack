---
title: Technology catalog
description: Which tools belong in every project and which depend on the work?
section: References
order: 0
---

Start with strict TypeScript, Effect, pnpm workspaces, Changesets and the [project checks](/docs/concepts/automated-checks#one-command-owns-the-feedback-loop). Use Effect UI for frontends and SQLite through Effect SQL by default for local transactions. A CLI may need neither.

Choose tools by [responsibility](/docs/concepts/application-composition). Add a state machine when earlier events change the next permitted action. Require [Maple Local](/docs/references/technologies/maple) for backend operations and [Effect UI DevTools](/docs/concepts/effect-ui-integration#inspect-an-interaction) for interactive Effect UI changes.

::TechnologyCatalog

## How this site uses The Stack

The Markdown files own this catalog. In a local copy, set `catalog.order` in `src/content/technologies/effect.md` to `-1` and run `pnpm build`. [Effect Schema](https://github.com/urban/the-stack/blob/main/src/data/technologies.ts) rejects the order and the [content loader](https://github.com/urban/the-stack/blob/main/src/data/content.ts) names the file.

Restore the order and rebuild. [Effect UI renders each article once](https://github.com/urban/the-stack/blob/main/src/site.ts) for both HTML and Markdown. Disable JavaScript and follow **View as Markdown**. The link still works because only **Copy as Markdown** needs a script.

The development server mounts the copy button with Effect UI. The published page uses the same copy rules in a small browser script. See [the site's implementation choices](https://github.com/urban/the-stack/blob/main/README.md#how-this-site-applies-the-stack) for the limits, tests and exceptions.

## Implementation and compatibility

[The Stack Mono](https://github.com/urban/the-stack-mono) demonstrates [one combination](/docs/concepts/local-first-application). Follow the [version selection rules](/docs/references/technologies/pnpm#select-the-newest-eligible-releases) for your project. Check module stability separately from package versions. Effect UI and some SQL and testing APIs can change even in stable releases.
