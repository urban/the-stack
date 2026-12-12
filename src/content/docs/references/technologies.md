---
title: Technology catalog
description: The prescribed tools and the responsibilities they serve.
section: References
order: 0
---

Use the Effect ecosystem first. The catalog maps tools to the [architecture's owners](/docs/concepts/application-composition). Strict TypeScript, Effect, pnpm workspaces, and the quality gate form the baseline. Add the frontend and persistence tools when the product has those responsibilities; use the same prescribed path.

::TechnologyCatalog

## Implementation and compatibility

This site owns the choices and rationale. The **forthcoming `the-stack-mono` reference** owns runnable code, configuration, exact dependency pins, setup, rule provenance, and verification. Its starting layout uses `apps/web`, `apps/server`, `apps/cli`, `packages/core`, `packages/db-sqlite`, and `tools/anti-slop`. See [reference readiness](/docs/concepts/local-first-application#reference-readiness) before treating it as available.

Use current stable releases unless an explicit compatibility exception is required. Resolve peers and runtime requirements together, and inspect module stability separately from package release status. Effect UI and some SQL/testing APIs have experimental or unstable designations. An upgrade must preserve the guarantees the application uses.

The selected TSRS path currently needs a compatible prerelease/version exception; keep it explicit and revalidate it when the wrapper's supported versions advance. This publishing site's selected pins are recorded in its README. The catalog describes application choices, rather than the site's dependency manifest or a verified compatibility matrix.
