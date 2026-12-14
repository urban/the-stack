---
name: stack-update
description: Audit and upgrade dependencies in a project that uses The Stack. Use when checking version compatibility, planning upgrades, or updating selected packages or the entire workspace.
---

# Update a Stack project

Keep installed skill files, unrelated tools and application structure outside a dependency update.

## Audit first

Read project instructions and the [Agents guide](https://the-stack.urbanfaubion.com/llms.txt). Resolve its technology and checks links against the site or use an equivalent local build. If policy is unavailable, report the gap and limit work to verified inventory. Inspect Git status, root and workspace manifests, catalogs, overrides, lockfiles, runtime pins, CI and actual check commands. During an audit, do not install, regenerate the lockfile, run automatic fixes or invoke a mutating gate.

- For named packages, examine required companions and affected consumers. Flag unrelated changes separately.
- For a full audit, include every workspace and root dependency field, development tools, package manager, engines and transitive constraints. Keep unchanged packages visible in the audit.
- In either scope, preserve aliases, peer ranges, workspace links, local files, Git references and vendored code. Resolve aliases against their actual registry packages.
- For each in-scope registry package check stable releases, exact release manifests and official migration notes at execution time. For npm, use read-only queries such as `pnpm view <package> dist-tags --json` and `pnpm view <package>@<version> engines peerDependencies peerDependenciesMeta deprecated --json`. Confirm the channel, including major changes. If evidence is unavailable, mark the candidate unverified.

Compare declared, resolved, latest stable and proposed versions by workspace and package. Include dated evidence and blockers. For an audit, return the comparison and recommendations without making changes.

## Plan compatible groups

When affected, resolve Effect and its adapters together. For toolchain changes, check the Effect lint wrapper, Oxlint, shared preset, TypeScript and TSRS backend against each other. Compare actual scripts and configs with supported versions. Revalidate existing prerelease exceptions. For each blocked upgrade explain the constraint, consumer impact and when to revisit it. Do not force peers, blanket-override transitive versions or imply the newest compatible version is latest.

Describe API and configuration changes, risks, tests and rollback for each independently applicable group. Preserve local rules and customizations. Separate architectural gaps for an adoption assessment. Obtain authorization covering the proposed changes before writing or installing. Existing approval counts within its scope. Leave unverified groups pending while proceeding with independently verified, authorized groups.

## Apply and verify

1. Record baseline results and protect local edits. Apply approved groups using the pinned package manager, exact direct installation pins and intentional peer ranges. Regenerate the lockfile with the package manager. Inspect unrelated churn and check aliases, catalogs and runtime pins.
2. Verify frozen installation and relevant product behavior. For compiler or lint changes, verify the invoked versions, full tsconfig coverage, rejection of representative violations and acceptance of corrected examples. Review changed rules and overrides. Run the project's checks and inspect automatic repairs. Never weaken diagnostics to get a pass.
3. If a group fails, stop its dependent changes. Preserve user work and give a concrete recovery path for the affected files and lockfile. Report the final declared and resolved versions, checks, deferred groups, conflicts and exceptions. Do not claim completion for skipped or unverified targets.
