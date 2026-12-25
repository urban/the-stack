---
name: pnpm
role: Manage packages, workspaces, and project scripts.
resources:
  - label: Workspaces
    href: https://pnpm.io/workspaces
  - label: Catalogs
    href: https://pnpm.io/catalogs
catalog:
  order: 4
  slugs:
    - pnpm
    - changesets
  role: pnpm manages workspaces and dependencies. Changesets manages package versions and changelogs.
---

Use a pnpm workspace so projects share dependency versions and checks. Follow [Effect's workspace model](https://github.com/Effect-TS/effect/blob/main/pnpm-workspace.yaml). Keep common tools and one lockfile at the root. Give packages clear responsibilities. A small CLI can start with one executable.

## Select the newest eligible releases

For setup, check pnpm and each direct dependency, including tools. During adoption or upgrades, check the packages in scope and their required companions.

1. Record a UTC cutoff and registry. Compare stable versions in descending order. Inspect tags, dates and manifests, for example with `npm view pnpm versions time dist-tags --json`.
2. Respect the effective [minimum release age](https://pnpm.io/settings#minimumreleaseage) and any stricter project policy. Never lower it, add exclusions or force peer compatibility. Check deprecation, engines, exports and peers against development and CI.
3. Choose the newest compatible set. Match Effect adapters, DevTools and `@effect/vitest` to Effect. Check Vitest against its browser provider and Playwright. Verify [TSRS and Oxlint support](/docs/references/technologies/tsrs) together. Document skipped releases and any required prerelease exception. Leave unverified groups pending.
4. Pin `packageManager`, verify `pnpm --version`, inspect the new lockfile and run `pnpm install --frozen-lockfile`. Run the [project checks](/docs/references/technologies/pnpm#share-one-check).

## Declare dependencies where they run

Put exact external installation pins in the default catalog of `pnpm-workspace.yaml`. Use `catalog:` in consuming manifests and `workspace:*` for local packages. Preserve intentional peer ranges.

- Declare runtime imports in the importing package's `dependencies`.
- Put test and build tools and their required local peers in the consumer's `devDependencies`. Include configuration imports.
- Keep shared tools at the root. Remove unused entries and check [resolved imports](/docs/references/technologies/oxlint#verify-diagnostics) against declared dependencies.

::Anchor{id="shared-notes-dependency-map"}

See how [Notes divides responsibilities](/docs/concepts/local-first-application#choose-workspaces-from-requirements).

## Share one check

Use one root command locally, in [commit hooks](/docs/references/technologies/lefthook) and in CI.

```json
{
  "scripts": {
    "check": "pnpm run format && pnpm run lint && pnpm run typecheck && pnpm run test"
  }
}
```

Run [Oxfmt](/docs/references/technologies/oxfmt), [type-aware linting](/docs/references/technologies/oxlint) and [type checks](/docs/references/technologies/tsrs) for every owned program. Build web assets before browser tests. For cached checks, test invalidation on toolchain, environment and configuration changes. Keep a fresh full run available.
