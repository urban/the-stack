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
    description: Share dependency pins across packages when needed.
related:
  - turborepo
  - typescript
catalog:
  order: 4
  slugs:
    - pnpm
    - turborepo
  role: pnpm workspaces hold the product; Turborepo is optional task coordination.
---

pnpm manages dependencies, workspaces, and repository commands without choosing the application runtime. Declare workspace packages in pnpm-workspace.yaml and commit pnpm-lock.yaml for reproducible installs. Judge standardization by fewer concepts and reliable commands as well as speed. Turborepo handles the task graph when coordinating checks across packages becomes useful.

<p class="note">Pin pnpm exactly in packageManager and verify Node requirements for the chosen release. Verify application runtime requirements independently.</p>

## When to use it

**Start here.** Use direct scripts for the product workspaces. Keep a working package manager during an approved migration; a shared catalog is optional.

**Adoption trigger.** Use pnpm workspaces by default for every project monorepo. Add a catalog when packages share dependency pins.

**Cost to own.** Own workspace configuration, declared dependencies, the lockfile, and an exact package-manager pin; verify runtime compatibility separately.
