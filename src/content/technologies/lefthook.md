---
name: Lefthook
role: Run the required pnpm check feedback loop before every commit.
principles:
  - id: early-feedback
    reason: Runs formatting, safe lint fixes, strict type checks, and tests at the commit boundary.
  - id: trustworthy-system
    reason: Blocks commits with unresolved failures and keeps the same validation entry point in local work and CI.
resources:
  - label: Lefthook guide
    href: https://lefthook.dev/
    description: Install and configure Git hooks for the project.
  - label: Staging automatic fixes
    href: https://lefthook.dev/configuration/stage_fixed/
    description: Understand how fixed files are added back to the commit.
  - label: Automated checks and feedback
    href: /docs/concepts/automated-checks
    description: Follow the required scripts and the automatic repair, verify, and repeat workflow.
related:
  - pnpm
  - oxlint
  - oxfmt
  - vitest
catalog:
  order: 8
  slugs:
    - lefthook
  role: "Run pnpm check before commits: automatic repairs, strict type checks, and tests."
---

**Required for maintained projects:** run the full root `pnpm check` from a version-controlled pre-commit hook and in CI. Mono installs Lefthook during `pnpm install` through its approved build and `prepare` script.

For new setup, configure the hook but keep `allowBuilds.lefthook` false and omit automatic installation, including `prepare`. Before an authorized `pnpm exec lefthook install`, confirm `git rev-parse --show-toplevel` matches the target, `git config --get core.hooksPath` shows no custom path and existing hooks do not conflict. Preserve existing hooks and report whether installation ran.

Stage successful repairs only for already-staged paths, preserve partial edits, and stop on restoration conflicts. Agents correct failures and never bypass hooks or weaken checks. Required CI status supplies the remote enforcement boundary. Compare [Mono's pre-commit hook](https://github.com/urban/the-stack-mono/blob/main/lefthook.yml) with the [required checks](/docs/concepts/automated-checks#one-command-owns-the-feedback-loop).
