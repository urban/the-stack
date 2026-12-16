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

**Required:** install a version-controlled pre-commit hook that runs the full root `pnpm check`. CI runs the same gate. Focused tasks support iteration; commits and handoffs retain the complete check.

Stage successful repairs only for already-staged paths, preserve partial edits, and stop on restoration conflicts. Agents correct failures and never bypass hooks or weaken checks. Required CI status supplies the remote enforcement boundary. Compare [Mono's pre-commit hook](https://github.com/urban/the-stack-mono/blob/main/lefthook.yml) with the [required checks](/docs/concepts/automated-checks#one-command-owns-the-feedback-loop).
