---
name: pnpm
role: Manage packages, workspaces, and project scripts.
principles:
  - id: early-feedback
    reason: Low-overhead local commands make frequent validation practical.
  - id: earned-complexity
    reason: Shared package tooling and commands reduce recurring setup and operational choices.
resources:
  - label: pnpm documentation
    href: https://pnpm.io/
    description: Learn dependency installation and project commands.
  - label: Workspaces
    href: https://pnpm.io/workspaces
    description: Understand package boundaries and workspace dependencies.
  - label: Catalogs
    href: https://pnpm.io/catalogs
    description: Manage exact external dependency versions in one place.
related:
  - typescript
  - changesets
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
4. Pin `packageManager`, verify `pnpm --version`, inspect the new lockfile and run `pnpm install --frozen-lockfile`. Run the [project checks](/docs/concepts/automated-checks#one-command-owns-the-feedback-loop).

## Declare dependencies where they run

Put exact external installation pins in the default catalog of `pnpm-workspace.yaml`. Use `catalog:` in consuming manifests and `workspace:*` for local packages. Preserve intentional peer ranges.

- Declare runtime imports in the importing package's `dependencies`.
- Put test and build tools and their required local peers in the consumer's `devDependencies`. Include configuration imports.
- Keep shared tools at the root. Remove unused entries and check that each import resolves through a declared dependency.

::Anchor{id="shared-notes-dependency-map"}

For a concrete layout, compare [Mono's workspace](/docs/concepts/local-first-application#choose-workspaces-from-requirements) with its [pinned catalog](https://github.com/urban/the-stack-mono/blob/main/pnpm-workspace.yaml). Use your own imports to decide which packages need each dependency.
