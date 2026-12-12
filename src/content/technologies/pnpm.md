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
  - typescript
catalog:
  order: 4
  slugs:
    - pnpm
  role: pnpm workspaces organize executable hosts, reusable packages, and root commands.
---

**Required:** pnpm workspaces for the product monorepo. Put executable hosts in `apps/` and reusable code in `packages/`, declare workspace dependencies, pin the package manager, and commit the lockfile. Runtime selection is separate from package management.

Start with root scripts for development and the shared check gate. Add task coordination/caching only when actual ordering or expensive repeated checks justify it. Preserve affected-consumer coverage and a fresh full-run fallback. Follow the [reference layout](/docs/concepts/local-first-application#use-the-standard-layout).
