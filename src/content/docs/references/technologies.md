---
title: Technology catalog
description: The prescribed tools and the responsibilities they serve.
section: References
order: 0
---

Use the Effect ecosystem first. The catalog maps tools to the [architecture's owners](/docs/concepts/application-composition). Strict TypeScript, Effect, pnpm workspaces, Changesets, and the quality gate form the baseline. Add the frontend and persistence tools when the product has those responsibilities; use the same prescribed path.

::TechnologyCatalog

## Implementation and compatibility

This catalog explains why each tool belongs in the stack. [The Stack Mono](https://github.com/urban/the-stack-mono) shows how the tools work together in Notes. Compare the [workspace layout](/docs/concepts/local-first-application#use-the-standard-layout) with Mono's [pinned dependencies](https://github.com/urban/the-stack-mono/blob/main/pnpm-workspace.yaml) and [verification steps](https://github.com/urban/the-stack-mono#verify-the-implementation).

Use current stable releases unless an explicit compatibility exception is required. Resolve peers and runtime requirements together, and inspect module stability separately from package release status. Effect UI and some SQL/testing APIs have experimental or unstable designations. An upgrade must preserve the guarantees the application uses.

The selected TSRS path currently needs a compatible prerelease exception. Keep it explicit and revalidate it when the wrapper's supported versions advance. For application versions, use Mono's catalog as a tested starting point. The documentation website has its own dependencies.
