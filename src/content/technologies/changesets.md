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

Use Changesets at the [workspace root](/docs/references/technologies/pnpm) to record how a change affects package consumers. Follow [Effect's release model](https://github.com/Effect-TS/effect/blob/main/.changeset/config.json). Version independently by default. Put published packages in a `fixed` group when consumers need them to ship together.

## Choose what gets a version

Install `@changesets/cli` as a root development dependency. Give workspaces names and valid SemVer versions. Start private. Set `baseBranch` to the integration branch, `commit` to `false` and `privatePackages` to `false` in `.changeset/config.json`. Override any different values in a starter template.

A private CLI then needs no package bump. A team that distributes a private application may deliberately version it for release notes or rollback. Preserve existing release controls when adopting The Stack.

## Review a release

For changes to versioned packages, run `pnpm changeset`. Select the affected packages and describe the impact. Preview with `pnpm changeset status`. Run `pnpm changeset version` only during an authorized release. Review manifests, changelogs and the lockfile. Verify a frozen install and run the [project checks](/docs/concepts/automated-checks). Tagging and publishing require separate authorization.

The [Stack changelog](/docs/references/changelog) tracks guide revisions independently.
