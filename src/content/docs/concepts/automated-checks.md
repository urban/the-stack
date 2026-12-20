---
title: Checks and feedback
description: One gate and shared runtime evidence for people and agents.
section: Concepts
order: 4
---

Make the architecture observable and enforceable. Contracts explain supported behavior, import checks protect boundaries, tests verify outcomes, and traces expose executed work. Keep focused feedback close to the capability and run the full gate before commits and handoffs.

## Review the change with an agent

Start with a short comparison of the [specification](/docs/concepts/values-and-principles#specifications) before and after the change. Link the source declarations and tests. For a private refactor, identify the preserved promise and its regression check.

1. **What can callers do?** Show who is authorized, the branded inputs, success, reachable errors, required services and affected interfaces.
2. **What can survive or leave?** Review storage, migrations, retained history, responses, error fields, tool outputs and trace attributes. Explain any new disclosure.
3. **What can happen more than once?** Identify changes to provider selection, deadlines, retries, concurrency, fallback or approval, even with identical types.
4. **What proves it?** Show one accepted case and one failure with observable results. Name any remaining uncertainty. Have a person choose a difficult case and inspect the code behind high-impact guarantees.

For example, an agent suggests retrying every failed Notes request. The RPC declarations are unchanged. The server gives each create a fresh ID. A lost reply followed by a replay can save two notes. Keep that write out of the retry policy and [test the lost reply](/docs/concepts/local-first-application#review-a-lost-reply).

## Choose the check that matches the failure

| Check                                     | Useful for                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Strict TypeScript and Effect diagnostics  | Incompatible contracts, missing requirements, floating work, and unsafe error/context handling. |
| Type-aware linting and Effect diagnostics | Recurring source mistakes and supported architectural rules.                                    |
| Pure and property tests                   | Domain rules, invariants, and transition properties.                                            |
| Controlled service tests                  | Failure handling, ordering, deadlines, cancellation, and cleanup obligations.                   |
| Story, Scene, and Play                    | UI transitions, rendered interactions, and composed runtime behavior.                           |
| Real integration/browser tests            | Persistence, actual process release, navigation, focus, and accessibility.                      |

Use Vitest and Effect-aware helpers as the shared application test path. Use Effect UI's test modalities for their assigned responsibilities and Playwright through Vitest Browser Mode for browser guarantees. Use Effect's schema-derived Arbitrary for generated cases where invariants benefit from them. Avoid module mocks that conceal dependencies; supply controlled service implementations through production contracts.

## Verify the promises at their owner

Give each capability focused checks for its guarantees. A controlled service should expose the readiness, progress, failures, completion order, and release acknowledgment its consumers need. Shared contract scenarios compare substitutable implementations; real-provider evidence establishes properties a substitute cannot prove.

For the notes application, verify shared title rules through UI/RPC and CLI, revision conflicts, migrations, transaction rollback, and persistence after reopening. Exercise trimmed titles at 0, 1, 120 and 121 UTF-16 code units, including internal newlines and supplementary characters. Force an audit insert failure for each mutation and inspect both tables. Verify that a stale write preserves history and the browser draft survives a conflict.

Use temporary file-backed SQLite for [migration evidence](/docs/references/technologies/sqlite#run-ordered-migrations). For notes, verify fresh initialization, upgrade a seeded first migration with notes and events intact, inspect the new index and ledger, reopen without replay and force a failed migration that blocks readiness. Test lock/busy handling and migration readiness when separate hosts share a file.

Exercise difficult boundaries deliberately:

- Wait for explicit readiness before advancing controlled time; a clock change does not establish that I/O reached the intended milestone.
- Hold a result, change the selected note, then deliver it. The new draft stays unchanged.
- Accept a write but withhold acknowledgment. Expire the response deadline and verify reconciliation rather than blind repetition.
- Block release, request cancellation, and attempt replacement. The new owner waits for completed cleanup.

Check exact public success, error and required service types. Prove that raw strings and mismatched brands cannot reach a store that expects a validated title. Pair this with invalid input at runtime. See [Mono's specification tests](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/contract.test.ts). Exercise [execution policies](/docs/concepts/execution-policies) with controlled time and [durable decisions](/docs/concepts/agent-workflows#verify-restart-and-replay) with a fresh runner.

A shared contract change needs affected-consumer checks. A private provider change can use focused verification during iteration while retaining the full gate at handoff.

## Make runtime evidence part of the capability

For backend operations, use stable Effect spans around core work and child spans around storage. Each Node host owns its scoped native OTLP/HTTP JSON tracer, service identity and shutdown flush. In [The Stack Mono](https://github.com/urban/the-stack-mono), both hosts [export traces](https://github.com/urban/the-stack-mono#inspect-backend-traces) using `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` with a default of `http://127.0.0.1:4318/v1/traces`. A deterministic integration test can collect real payloads on loopback and verify operation names, failure status and parentage across a successful operation and a conflict.

Use Maple Local to inspect those traces through the dashboard or structured queries. Verify retrieval separately from export. Scope access and retention to the project and exclude secrets and user content. The browser inspector shows Messages and Commands separately. Mono does not provide browser-to-server trace propagation, exported logs or metrics. Add those only for a concrete diagnostic need. A pure calculation needs no telemetry service.

## One command owns the feedback loop

Every maintained Stack project has the same root scripts:

| Script           | Required behavior                                                                    |
| ---------------- | ------------------------------------------------------------------------------------ |
| `pnpm format`    | Write Oxfmt repairs.                                                                 |
| `pnpm lint`      | Apply safe type-aware fixes, normalize formatting, and fail on unresolved errors.    |
| `pnpm typecheck` | Check every owned tsconfig with the supported TSRS/Effect toolchain.                 |
| `pnpm test`      | Build web assets when applicable, then run behavior, integration and browser checks. |
| `pnpm check`     | Run the four stages in sequence and stop on failure.                                 |

```json
{
  "scripts": {
    "check": "pnpm run format && pnpm run lint && pnpm run typecheck && pnpm run test"
  }
}
```

Lefthook runs that gate before commits; CI runs the same gate and rejects unapplied automatic repairs. Preserve partial staging: add repairs only to already-staged paths and stop on restoration conflicts. Review automatic edits, fix failures, and rerun. Never bypass hooks, weaken tests, disable rules, or suppress failures to obtain a passing result. Protect the branch with a required CI status where supported.

Keep correctness diagnostics blocking and migration/style advice advisory. Preserve full-program compiler checks: lint-selected file coverage is insufficient. Verify exact supported compiler/backend versions together. See [how to run Mono's checks](https://github.com/urban/the-stack-mono#verify-the-implementation) and the [tests for shared behavior across RPC and CLI](https://github.com/urban/the-stack-mono/blob/main/tests/rpc-cli.test.ts).

## Enforce supported architectural boundaries

Check the [catalog and dependency declarations](/docs/references/technologies/pnpm#declare-dependencies-where-they-run) against production, test and configuration imports in each workspace. Verify a frozen install, private package versions and [Changesets configuration](/docs/references/technologies/changesets).

Reject forbidden imports, including those reached through relative paths, re-exports, and indirect dependencies:

- Core cannot import hosts, SQLite implementations, or UI internals.
- Browser-consumed protocol exports cannot load platform code or initialize live providers.
- Consumers use supported contracts and exports; only designated hosts select concrete providers.
- Contract and testing entries remain safe independently of provider initialization.
- A fixture or demo cannot reach a live side effect. Test the consumer with a controlled provider and verify the real provider separately.

Prove both sides: representative forbidden arrangements fail and supported arrangements pass. An installed checker is not evidence that a rule runs. Keep exceptions narrow and justified. The reference extends the Cloudflare Oxlint configuration and recommended Effect preset with explicit error rules. Check the [lint policy](/docs/references/technologies/anti-slop) before replacing any local rules.

## Keep iteration fast without losing coverage

Use focused tasks during development. Distinguish affected-task selection, filtering within a task, and reuse of cached results. Shared contracts, configuration, toolchains, generated prerequisites, and environment inputs affect what must run. Validate selection/invalidation before relying on them and retain a fresh full-run fallback. Direct package scripts are the baseline; add task coordination only for a demonstrated execution or caching need.

Compare representative changes at equivalent confidence, including diagnosis, corrections, review, and integration evidence. Faster commands, more packages, and passing types alone do not establish an architectural improvement.

## Evaluate probabilistic providers

When adding model integration, keep versioned evaluation inputs and explicit quality criteria with the capability. Compare model/prompt versions on useful outputs, failures, latency, and relevant resource cost. Schema compatibility alone cannot establish output quality. Real subprocess lifecycle checks and controlled consumer tests remain separate evidence.
