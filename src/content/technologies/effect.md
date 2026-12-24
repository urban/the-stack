---
name: Effect
target: Effect 4
role: Describe how work executes, including failures, dependencies, and resources.
resources:
  - label: Effect 4 documentation
    href: https://effect.website/docs/v4/
  - label: Effect source and packages
    href: https://github.com/Effect-TS/effect/tree/main
  - label: Effect 4 migration guide
    href: https://github.com/Effect-TS/effect/blob/main/MIGRATION.md
catalog:
  order: 2
  slugs:
    - effect
  role: Effect executes operations with explicit failures, dependencies, concurrency, and resource scopes.
---

Use Effect for operations that need services, typed failure handling or resource cleanup. Leave deterministic rules in plain functions.

## Check the installed version

For idiomatic patterns, start with `.agents/context/repos/effect/LLMS.md` in the [checkout the skills maintain](/docs/skills#load-a-skill). Inspect examples in `ai-docs/` and compare the module under `packages/effect/src/` with its tests under `packages/effect/test/`.

Upstream can be ahead of the installed release. Before using an unfamiliar API, resolve Effect from the package that will import it. Run `node -p "require.resolve('effect/package.json')"` there and check the version against the lockfile.

Read the installed `AGENTS.md`. Follow the relevant examples under `ai-docs/`, including the linked `LLMS.md` guides for Effect UI. Read the implementation under `src/` and check the tests for the behavior you rely on. If tests or source are missing, consult the corresponding release tag in the upstream repository.

Keep reference files read-only. Import through public package exports. Report the version, files consulted and a local check that demonstrates the behavior. On upgrades, verify the references still resolve.

## Read the agreement before running it

Read `Effect<A, E, R>` as a contract. Callers receive `A`, can handle the expected failures in `E` and must supply the services in `R`. Use [distinct types](/docs/concepts/values-and-principles#valid-states) so a caller cannot mistake a failed lookup for an empty result.

Recover only from failures the caller understands. A missing file might be expected. A defect, interruption or uncertain write needs different handling.

Use Schema at external boundaries and [Layers](/docs/concepts/application-composition#supply-providers-and-own-their-lifetimes) for host-owned construction. Review [execution policies](/docs/concepts/execution-policies) when a Layer changes, even if every signature stays the same.
