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
    href: /docs/concepts/automated-checks/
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

Lefthook runs The Stack’s feedback loop at the commit boundary. Every maintained Stack project installs a `pre-commit` hook that runs the root `pnpm check` command: automatic formatting, safe type-aware lint fixes, strict type checks, and tests.

## Keep the gate automatic

Install hooks during setup and keep their configuration in version control. This website uses `prepare` to run `lefthook install`. The hook blocks a commit when checks fail and stages successful repairs only for paths already staged. Lefthook temporarily hides unstaged edits in partially staged files, then restores them. Unrelated edits remain outside the commit; conflicts during restoration must stop it for review.

Agents fix remaining failures and rerun the gate. They must not use hook bypasses, disable rules, or weaken tests to obtain a passing commit. CI runs the same gate and rejects missing formatting or lint repairs left in the working tree. Local hooks can be bypassed outside agent instructions, so a required CI status is the shared enforcement boundary.

## When to use it

**Start here.** Required for every maintained Stack project, including this website MVP.

**Adoption trigger.** Configure the feedback scripts as soon as a project has maintained source. Install Lefthook and prove that the real commit path refuses a representative failure.

**Cost to own.** Keep checks useful and deterministic, document setup, preserve partial edits, and keep the CI gate aligned with the local command. Run focused scripts during development; the commit gate runs the complete suite.
