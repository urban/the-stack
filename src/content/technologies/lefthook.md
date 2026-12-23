---
name: Lefthook
role: Run the project's checks before a commit.
principles:
  - id: early-feedback
    reason: Catch mistakes before they reach other contributors.
  - id: trustworthy-system
    reason: Local work and CI run the same checks.
resources:
  - label: Lefthook guide
    href: https://lefthook.dev/
    description: Install and configure Git hooks for the project.
  - label: Staging automatic fixes
    href: https://lefthook.dev/configuration/stage_fixed/
    description: Understand how fixed files are added back to the commit.
  - label: Checks and feedback
    href: /docs/concepts/automated-checks
    description: See which checks to run and when to review fixes.
related:
  - pnpm
  - oxlint
  - oxfmt
  - vitest
catalog:
  order: 8
  slugs:
    - lefthook
  role: Lefthook runs pnpm check before commits in maintained projects.
---

Maintained projects run [the full check](/docs/concepts/automated-checks#one-command-owns-the-feedback-loop) in a version-controlled pre-commit hook and in CI. Preserve partial staging. Stage repairs only on already-staged paths and stop on restoration conflicts.

For new projects, configure the hook with `allowBuilds.lefthook` set to `false`. Omit automatic installation, including `prepare`. Existing projects may already have an approved install script.

Before running `pnpm exec lefthook install`, get authorization. Confirm `git rev-parse --show-toplevel` matches the target, `git config --get core.hooksPath` shows no custom path and existing hooks do not conflict. Preserve them and report installation status.
