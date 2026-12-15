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

## Declare dependencies where they run

Put one exact pin per external installation in the default `catalog` of `pnpm-workspace.yaml`. Use `"catalog:"` in every consuming manifest, including the root, even for a single consumer. Use `"workspace:*"` for internal packages. Keep intentional peer compatibility ranges in `peerDependencies` and install the matching peers needed for local use. A catalog supplies versions, never ownership.

- Declare runtime imports in the importing workspace's `dependencies`. In Mono, core uses Effect. SQLite uses Effect, core and `@effect/sql-sqlite-node`. Host assembly uses Effect, core and SQLite. CLI and server each use Effect, core, host and `@effect/platform-node`. Web uses Effect and core's browser-safe RPC export.
- Declare test, build and config imports in the consuming workspace's `devDependencies`. Core uses `@effect/vitest` with its Vitest peer. SQLite and web tests import Vitest. Web uses Vite, the host port helper, Effect UI DevTools and its Node peer `@effect/platform-node` for development. Keep those Node imports out of browser code.
- Put shared tools, [Changesets](/docs/references/technologies/changesets), root scripts' dependencies and root test imports in root `devDependencies`. Both Mono's root launcher and web build use Vite, so both declare it. Do not rely on hoisting or a sibling's declarations.

Start with root scripts for development and the shared check gate. Add task coordination/caching only when actual ordering or expensive repeated checks justify it. Preserve affected-consumer coverage and a fresh full-run fallback. Follow the [reference layout](/docs/concepts/local-first-application#use-the-standard-layout).
