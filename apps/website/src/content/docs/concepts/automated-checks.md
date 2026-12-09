---
title: Automated checks and feedback
description: Enforce capability boundaries and verify their guarantees through one feedback loop.
section: Concepts
order: 7
---

Build the responsibility model into the normal development path. Contracts make capabilities explicit; import checks protect their boundaries; behavioral checks establish promised outcomes. When a correction recurs, improve the model or the executable feedback so the next agent receives the same constraint automatically.

## Choose the check that matches the failure

| Check                    | Useful for                                                         |
| ------------------------ | ------------------------------------------------------------------ |
| Strict TypeScript        | Invalid data shapes, missing cases, incompatible contracts.        |
| Effect-aware diagnostics | Lost work, missing services, unsafe error/context handling.        |
| Type-aware linting       | Recurring code patterns and enforceable architectural conventions. |
| Behavior tests           | Outcomes, limits, failure handling, and cleanup.                   |
| Browser checks           | Navigation, focus, layout, and behavior in the actual browser.     |

Use each check for the property it establishes. Compilation checks compatible types; behavior and integration checks establish the relevant execution guarantees. A build that only transpiles does not establish either.

## Design verification with capability ownership

For each capability, identify its supported guarantees, the evidence that establishes them, and the owner of that verification. A package may need several focused tasks for rules, service behavior, interactions, and integration. One broad verification task can make unrelated work part of every development loop, even when the code has clear boundaries.

Production and consumer tests use the same supported contracts with explicitly supplied live or testing implementations. Controlled implementations should expose the readiness, progress, failures, completion order, and interruption behavior needed to test consumers meaningfully. Fixtures must never become an implicit production fallback.

Retain separate evidence for guarantees a substitute cannot establish. A controlled service can show that a consumer waits for cleanup acknowledgment; it cannot prove that a real process released a device. Real-provider, browser, process, and device checks remain necessary where the contract depends on them. Shared contract scenarios can test live and testing implementations for consistent behavior without replacing those integration checks.

Verification follows dependencies as well as textual edits. A small contract change can affect many consumers; a private implementation change may need a narrower set of checks. The [reservation design example](/docs/concepts/capability-design) connects verification to the guarantees and responsibilities of each part.

### Control milestones, time, and completion order

For the reservation editor, test the supported interaction with controlled storage behind the production service contract:

1. **Establish readiness.** Wait for an explicit signal that the operation reached the storage request. Let the test hold acceptance and response delivery separately. An arbitrary sleep or an advanced clock does not prove that I/O reached this milestone.
2. **Deliver a late result.** Submit a change for reservation A, hold its response, and switch the editor to reservation B. Accept A’s change and then deliver its response. Assert that B’s draft and pending state stay unchanged, while the accepted outcome remains associated with A and its operation identity.
3. **Exercise uncertainty.** In a separate scenario, accept the write but withhold acknowledgment. Once the response deadline is registered, advance controlled time to expire it. Assert an uncertain outcome and reconciliation using the original operation identity. A timeout or dismissal cannot establish that an accepted change was undone.
4. **Check owned cleanup.** Where a capability owns an exclusive resource, block its finalizer, request cancellation, and request a replacement. Assert that replacement cannot acquire the resource until cleanup is acknowledged; release the finalizer and then observe acquisition. A cancellation request alone is insufficient.

State expected outcomes from the contract before writing the assertions. Keep these checks focused on observable behavior rather than private actor events. Controlled implementations establish how consumers handle these situations; real storage and host/browser checks still establish persistence, actual resource release, and view synchronization.

## Make runtime evidence part of the capability

Build useful evidence into operational work from the first runnable slice. Give operations stable product names, correlate related work, and record outcomes, failures, and relevant timing. Keep the host responsible for configuring collection and a retrieval path that people and agents can use.

Telemetry is the emitted traces, logs, and metrics. Observability is the ability to answer useful questions from that evidence. Provide a human-readable view and structured queries so a person and an agent can follow the same operation. OpenTelemetry supports portable instrumentation and export while the host chooses the storage and viewing tools.

Scope collection and retrieval to the intended project, user, and operation. Record only the context needed to diagnose behavior; exclude credentials and unnecessary personal content, and apply the host’s access and retention policy. Verify that correlation helps find the relevant operation without exposing another user’s data.

Verify retrieval with an actual operation and an expected failure. A tracing library alone does not establish that useful evidence is recorded or accessible. Runtime evidence explains an execution; contract tests and integration checks still establish the required guarantees.

Use the evidence to form an explanation, make a bounded change, and compare a fresh run. Distinguish what was observed from what was inferred.

## Distinguish selection, filtering, and caching

| Mechanism          | Responsibility                                                      |
| ------------------ | ------------------------------------------------------------------- |
| Affected selection | Choose which tasks a change requires, including affected consumers. |
| Runner filtering   | Narrow work inside a selected task.                                 |
| Caching            | Reuse results for declared inputs.                                  |

None establishes that the others are correct. Filtering by a changed filename can miss affected consumers, and a cache hit cannot prove that the required task was selected. Audit source dependencies, shared configuration, environment inputs, toolchains, and generated prerequisites before trusting reused evidence. Record selected, executed, and reused tasks separately.

Keep a trustworthy fresh full-run fallback that bypasses cached results. Validate selection and invalidation with representative changes before relying on them. [Turborepo](/docs/references/technologies/turborepo) can coordinate a task graph when justified; adding it does not establish that the graph or cache inputs are complete.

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

### Use the Rust checker in fast mode

Prefer [tsrs](/docs/references/technologies/tsrs) for TypeScript checking and
Oxlint's type-aware backend. This repository runs `tsrs --noEmit --fast` for
both the root tooling/test program and the website program. Its lint script uses
`TSRS_FAST=1 effect-tsgo --tsrs-lint=7.1.0-beta.tsrs6 oxlint --type-aware`,
with safe fixes and formatting normalization. Keep the standalone checks:
`--type-check` in lint reports selected-file diagnostics, not complete tsconfig
coverage. Retain framework-specific checks where a project needs them.

Fast mode preserves configured strictness but can change diagnostics and exit
status in recursive-type and checking-order cases. Use `--fast false` to
investigate compiler differences and `TSRS_FAST=0` for the lint backend.
These comparison runs stay outside the normal fast loop. Measure time and peak
memory on the project before claiming a gain.

Pin a published mutually supported tsrs/Effect/Oxlint combination. The TSRS
reference records this repository's approved temporary prerelease/version
exception and its revisit condition. Correctness errors remain blocking;
Effect idiom and migration warnings remain advisory.

## Enforce the loop with Lefthook and CI

[Lefthook](/docs/references/technologies/lefthook) is required in every Stack project. Install its Git hooks during project setup and run `pnpm check` from `pre-commit`. A failed check blocks the commit. Add automatic repairs back only to files already staged; never stage unrelated work just because checks ran.

This website installs Lefthook through `prepare` and stages repairs to already-staged paths after the gate passes. Lefthook temporarily hides unstaged edits in partially staged files and restores them afterward. Unrelated edits remain outside the commit. Conflicts during restoration must stop the commit for review. Formatting may also update other maintained source files; those changes remain unstaged for review.

CI runs the same writing command and fails if it leaves tracked changes, so missing automatic repairs cannot pass silently. It also catches failures when a local hook was not installed or was bypassed. Agents must not bypass hooks, disable rules, weaken tests, or suppress failures to obtain a passing result. Project instructions communicate that rule; local Git hooks alone cannot prevent every bypass. Protect the target branch with a required CI status where the host supports it.

The website’s gate includes Rust-backed type-aware Oxlint with Effect rules,
full root and website tsrs checks, a production build, static acceptance tests,
and Playwright browser and accessibility tests. Effect UI renders the static
site through Vite; the only published client script is the documentation
Markdown clipboard control.

## Prove the check works

Do not count an installed plugin as enforcement. Introduce a representative violation, confirm that the real command fails, correct it, and confirm that it passes. Keep those fixtures when they protect a meaningful rule.

A check that accepts everything provides false confidence. A rule that rejects valid work too often encourages avoidance. Keep exceptions narrow, explain the reason, and revisit them.

## Enforce supported architectural boundaries

Make checks match the intended public boundaries:

- Contract and testing entries remain safe through their transitive dependency closure, without loading native or platform implementations.
- Lower capabilities do not import higher workflows or presentation internals.
- Consumers use supported exports rather than private controllers.
- Concrete provider selection stays at designated composition roots.

Dependency checks account for re-exports and indirect imports. Check the supported entries of a cohesive capability so contract, live, and testing responsibilities can share a package without exposing provider initialization to consumers.

Prove both sides of a rule: a forbidden import fails, and a legitimate supported arrangement passes. Do not use false metadata, blanket exceptions, or label every caller a composition root to satisfy the checker. Platform-specific rules, such as renderer isolation in a desktop application, remain project adaptations.

These are application design and enforcement criteria. The website does not distribute an application boundary checker or install these rules in a reader’s project.

## The Stack’s target baseline

Target application projects use strict TypeScript, Effect-aware feedback, compatible type-aware Oxlint, and the generic and Effect-specific anti-slop rule policy. Automatic formatting, safe lint fixes, Lefthook, and the root script convention are required. Use one formatter that covers the maintained source formats; this website uses Oxfmt with Astro support. Optional tools should address a concrete gap.

This website implements its own feedback loop. Packaged application configurations and installers remain deferred. Reading the site does not install enforcement in another project, and passing checks does not remove the need for review.
