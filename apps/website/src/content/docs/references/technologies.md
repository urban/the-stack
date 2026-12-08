---
title: Technology catalog
description: The selected tools, their architectural roles, and the requirements that justify additional tooling.
section: References
order: 0
---

The tools support one responsibility model: strict TypeScript expresses contracts, Effect composes operational work and services, Effect UI and Effect UI Kit power frontends, state machines coordinate backend lifecycles when needed, and Layers assemble providers at the host. Target applications use a pnpm monorepo and the type-aware quality baseline. Select additional tools for specific execution or verification needs within that architecture.

Use portable telemetry and a local retrieval path to make [runtime evidence](/docs/concepts/automated-checks#make-runtime-evidence-part-of-the-capability) available to people and agents. [Maple Local](/docs/references/technologies/maple) is the preferred local backend; Effect owns instrumentation and OTLP export.

::TechnologyCatalog

## How to use this reference

Use each reference for its assigned role, requirement status, concrete adoption conditions, and ownership cost. Start from the capability and its guarantees; add tooling to fill an identified gap. Grouping tools together does not require installing them together.

Verify exact releases, runtime requirements, and peer compatibility before adoption. Experimental integrations need explicit evaluation. This catalog is not a compatibility matrix, an installation manifest, or a list of this website’s runtime dependencies.
