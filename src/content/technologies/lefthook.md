---
name: Lefthook
role: Run the project's checks before a commit.
resources:
  - label: Lefthook guide
    href: https://lefthook.dev/
  - label: Staging automatic fixes
    href: https://lefthook.dev/configuration/stage_fixed/
catalog:
  order: 8
  slugs:
    - lefthook
  role: Lefthook runs pnpm check before commits in maintained projects.
---

Use a version-controlled hook to run [the same check as CI](/docs/concepts/automated-checks#one-command-owns-the-feedback-loop) before committing. Preserve partial staging. Stage repairs only on already-staged paths and stop on restoration conflicts.

For new projects, configure the hook with `allowBuilds.lefthook` set to `false`. Omit automatic installation, including `prepare`. Existing projects may already have an approved install script.

Before running `pnpm exec lefthook install`, get authorization. Confirm `git rev-parse --show-toplevel` matches the target, `git config --get core.hooksPath` shows no custom path and existing hooks do not conflict. Preserve them and report installation status.

CI should reject unapplied fixes. Check branch rules before relying on them. Changing remote settings requires separate authorization.
