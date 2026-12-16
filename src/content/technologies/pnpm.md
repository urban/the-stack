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

**Required:** pnpm workspaces for the product monorepo. Put executable hosts in `apps/` and reusable code in `packages/`, declare workspace dependencies, pin the package manager, and commit the lockfile. Runtime selection is separate from package management.

## Select the newest eligible releases

For a new project, resolve pnpm itself and every direct external dependency, including development tools. For adoption and updates, apply this policy to selections in scope. [Mono's tooling export](https://github.com/urban/the-stack-mono#reuse-the-tooling-defaults) records a tested combination. Its versions and the locally installed manager can lag the registry.

1. Record a UTC cutoff and registry. Inspect version history, release times and tags, for example with `npm view pnpm versions time dist-tags --json`. Compare stable releases in descending SemVer order. Check exact manifests for deprecation, engines, peer ranges, optional peers the application uses and supported exports. Check the selected runtime and CI too.
2. Choose the newest stable releases that work together and meet the effective [minimum release age](https://pnpm.io/settings#minimumreleaseage). Check the active pnpm policy, including stricter project settings. The reference uses the 24-hour default. Never reduce the delay, add exclusions or force peers to get a newer pin. Check the resulting dependency tree.
3. Resolve Effect and its adapters, DevTools and test integration at the same release. Match Vitest to its browser provider and verify Playwright and Chromium. Check the published `@effect/tsgo` support table for **both** Oxlint and TSRS, alongside the Cloudflare preset and TypeScript. When stable TSRS cannot supply the required backend, document the newest supported eligible prerelease and match the lint flag to it. Revisit this exception every time.
4. Record selected versions and explain skipped newer releases with dates and constraints. Leave unverifiable choices pending. Pin `packageManager` as `pnpm@X.Y.Z`, confirm `pnpm --version` in the project, generate and inspect the lockfile with that manager, then run `pnpm install --frozen-lockfile` and the full gate. Preserve existing approval boundaries.

## Declare dependencies where they run

Put one exact pin per external installation in the default `catalog` of `pnpm-workspace.yaml`. Use `"catalog:"` in every consuming manifest, including the root, even for a single consumer. Use `"workspace:*"` for internal packages. Keep intentional peer compatibility ranges in `peerDependencies` and install the matching peers needed for local use. A catalog supplies versions, never ownership.

Declare runtime imports in each importer's `dependencies`. Declare test, build and config imports and required peers in the consuming workspace's `devDependencies`. Keep shared tools at root. Check production, test, script and configuration imports against local declarations. Remove unused declarations and catalog entries. Never rely on hoisting.

### Shared notes dependency map

Use these exact owners for the [six-workspace notes application](/docs/concepts/local-first-application#use-the-standard-layout). Internal names below denote workspace paths. For different requirements, add or omit dependencies with their actual consumers and explain deviations.

| Owner                          | dependencies                                  | devDependencies                                                                                                                                                                                                          |
| ------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Root                           | None                                          | `@changesets/cli`, `@cloudflare/oxlint-config`, `@effect/tsgo`, core, `@types/node`, `@vitest/browser-playwright`, `effect`, `lefthook`, `oxfmt`, `oxlint`, `playwright`, `tsrs`, `typescript`, `vite`, `vitest`, `yaml` |
| apps/cli and apps/server, each | `effect`, `@effect/platform-node`, core, host | None                                                                                                                                                                                                                     |
| apps/web                       | `effect`, core                                | `vite`, `vitest`, `@effect/ui-devtools`, `@effect/platform-node`, host                                                                                                                                                   |
| packages/core                  | `effect`                                      | `@effect/vitest`, `vitest`                                                                                                                                                                                               |
| packages/db-sqlite             | `effect`, core, `@effect/sql-sqlite-node`     | `vitest`                                                                                                                                                                                                                 |
| packages/host                  | `effect`, core, db-sqlite                     | None                                                                                                                                                                                                                     |

Use one root TypeScript program with root-only `@types/node`. Root integration tests import Effect and the public core contract and RPC exports. Check workspace boundaries and the catalog with TypeScript and YAML. Keep core Effect tests local with their Vitest peer and run SQLite and web tests with local Vitest.

Root `dev` launches the server and Vite together and stops both on exit. Root `notes` and `server` run the respective entrypoints. Root `build` and `workbench` delegate to web's `build` and `dev` scripts. Both launchers use Vite. Web's Vite config imports the host's isolated `./port` export for proxy targets and uses DevTools with its Node peer. Keep these imports out of browser code. Add task coordination only when actual ordering or expensive repeated checks justify it. Preserve affected-consumer coverage and a fresh full-run fallback.
