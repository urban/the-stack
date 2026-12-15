---
name: Changesets
role: Record package version decisions and generate package changelogs.
principles:
  - id: explicit-behavior
    reason: Each change identifies affected packages and its impact on consumers.
  - id: early-feedback
    reason: Review pending bumps before applying them to the workspace.
resources:
  - label: Changesets guide
    href: https://changesets.dev/guide/getting-started
    description: Record changes and prepare package versions.
related:
  - pnpm
---

**Required for every Stack application**, including a single CLI. Install `@changesets/cli` as a root development dependency using the [pnpm catalog](/docs/references/technologies/pnpm). Give the root, apps and packages names and valid SemVer versions. New workspaces start private, for example at `0.1.0`. Commit `.changeset/config.json` with the project's integration branch as `baseBranch`, `privatePackages` set to `{ "version": true, "tag": false }` and `commit` set to `false`. Keep existing public package contracts and release controls when adopting the tool.

1. For a change that belongs in package history, run `pnpm changeset`. Choose the affected packages and patch, minor or major bumps. Describe the impact on consumers. Include the generated Markdown with the change.
2. Preview pending bumps with `pnpm changeset status`.
3. Only during an authorized release, run `pnpm changeset version`. Review consumed entries, manifests, internal dependencies, lockfile and generated package changelogs. Verify a frozen install and run `pnpm check` before committing version changes. Tagging and publication require separate authority.

The [Stack changelog](/docs/references/changelog) tracks changes to these standards. Its IDs are independent of application versions and package release notes.
