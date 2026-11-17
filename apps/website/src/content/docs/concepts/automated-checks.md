---
title: Automated checks and feedback
description: Turn recurring corrections into executable feedback that agents can act on.
section: Concepts
order: 4
---

When a mistake keeps recurring, decide where its correction belongs. A better data model can prevent it; a lint rule can reject it; a focused test can make its consequences visible.

## Choose the check that matches the failure

| Check                    | Useful for                                                         |
| ------------------------ | ------------------------------------------------------------------ |
| Strict TypeScript        | Invalid data shapes, missing cases, incompatible contracts.        |
| Effect-aware diagnostics | Lost work, missing services, unsafe error/context handling.        |
| Type-aware linting       | Recurring code patterns and enforceable architectural conventions. |
| Behavior tests           | Outcomes, limits, failure handling, and cleanup.                   |
| Browser checks           | Navigation, focus, layout, and behavior in the actual browser.     |

No single layer establishes correctness. A successful build may only mean source code transpiled. An in-memory test does not prove how an external provider behaves.

## One command owns the feedback loop

Every Stack project has a root `pnpm check` script. It runs the same named scripts for people, agents, commit hooks, and CI:

| Script           | Required behavior                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `pnpm format`    | Write consistent formatting directly to source files.                                                                    |
| `pnpm lint`      | Apply safe automatic fixes, then fail on unresolved type-aware lint violations. Normalize the formatting of those fixes. |
| `pnpm typecheck` | Run strict compiler checks and any framework or Effect diagnostics required by the project.                              |
| `pnpm test`      | Run the project’s automated tests and required build or integration prerequisites.                                       |
| `pnpm check`     | Run format, lint, typecheck, and test in sequence. Stop on failure.                                                      |

```json
{
  "scripts": {
    "check": "pnpm run format && pnpm run lint && pnpm run typecheck && pnpm run test"
  }
}
```

Formatting writes changes by default. Linting attempts safe repairs before reporting what remains. Do not send an agent a list of formatting warnings it can resolve mechanically. Type errors, unresolved lint violations, and failing tests still return a nonzero exit code. Avoid automatic lint suggestions or dangerous fixes that can change behavior.

1. The agent makes a focused change and runs `pnpm check`.
2. Formatting and safe lint fixes repair mechanical issues.
3. Remaining failures give the agent concrete feedback to act on.
4. The agent corrects its work, inspects the resulting diff, and repeats the gate.
5. Review assesses the behavior and the checks’ coverage.

Run individual scripts during development for a shorter loop. Run the complete gate before a commit or handoff.

## Enforce the loop with Lefthook and CI

[Lefthook](/docs/references/technologies/lefthook/) is required in every Stack project. Install its Git hooks during project setup and run `pnpm check` from `pre-commit`. A failed check blocks the commit. Add automatic repairs back only to files already staged; never stage unrelated work just because checks ran.

This website installs Lefthook through `prepare` and stages repairs to already-staged paths after the gate passes. Lefthook temporarily hides unstaged edits in partially staged files and restores them afterward. Unrelated edits remain outside the commit. Conflicts during restoration must stop the commit for review. Formatting may also update other maintained source files; those changes remain unstaged for review.

CI runs the same writing command and fails if it leaves tracked changes, so missing automatic repairs cannot pass silently. It also catches failures when a local hook was not installed or was bypassed. Agents must not bypass hooks, disable rules, weaken tests, or suppress failures to obtain a passing result. Project instructions communicate that rule; local Git hooks alone cannot prevent every bypass. Protect the target branch with a required CI status where the host supports it.

The website’s gate includes type-aware Oxlint, root TypeScript checks, Astro diagnostics, a production build, static acceptance tests, and Playwright browser and accessibility tests. Oxlint does not yet lint Astro templates; Astro diagnostics and browser checks cover framework-specific behavior. The static website does not use Effect, so it does not install Effect diagnostics solely for this gate.

## Prove the check works

Do not count an installed plugin as enforcement. Introduce a representative violation, confirm that the real command fails, correct it, and confirm that it passes. Keep those fixtures when they protect a meaningful rule.

A check that accepts everything provides false confidence. A rule that rejects valid work too often encourages avoidance. Keep exceptions narrow, explain the reason, and revisit them.

## The Stack’s target baseline

Target application projects use strict TypeScript, Effect-aware feedback, compatible type-aware Oxlint, and the generic and Effect-specific anti-slop rule policy. Automatic formatting, safe lint fixes, Lefthook, and the root script convention are required. Use one formatter that covers the maintained source formats; this website uses Oxfmt with Astro support. Optional tools should address a concrete gap.

This website implements its own feedback loop. Packaged application configurations and installers remain deferred. Reading the site does not install enforcement in another project, and passing checks does not remove the need for review.
