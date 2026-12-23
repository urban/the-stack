---
title: Checks and feedback
description: Choose evidence that can expose the failure you care about.
section: Concepts
order: 5
---

A fast test is useful when it can catch the mistake. A simulated client can show that a draft survives a timeout. To find out whether a retry writes twice, inspect the real store.

## Review the change with an agent

Start with the [specification](/docs/concepts/application-composition#write-the-specification-first) before and after. Link the declarations and tests. For a private refactor, name the promise that stays the same.

1. Who can call it? Check inputs, success, reachable failures, services and affected callers.
2. What survives or leaves? Include stored history, errors, tool output and telemetry.
3. What can run twice? Check deadlines, retries, cancellation and recovery even if the types match.
4. What proves it? Show a success, a failure and what remains uncertain. Ask a person to inspect high-impact changes to permissions, transactions and data loss.

## Choose the check that matches the failure

| Check                    | Useful for                                                       |
| ------------------------ | ---------------------------------------------------------------- |
| Type tests               | Swapped brands, changed failures or missing services.            |
| Pure and property tests  | Rules that must hold across many inputs.                         |
| Controlled services      | Delays, ordering, interruption and cleanup.                      |
| Story, Scene and Play    | UI transitions, rendering and command execution.                 |
| Real browser or provider | Focus, media, transactions, restarts and process exit.           |
| Independent clients      | Conflicts, duplicate delivery and compatibility across versions. |

Use [Vitest](/docs/references/technologies/vitest) and Effect helpers. Supply controlled services through the production contract. Prove each check rejects a representative mistake and accepts its correction.

## Verify the promises at their owner

- **Boundary.** Reject malformed input. Round-trip accepted values through the wire and storage. Compare the original and decoded values.
- **Host.** Reject invalid configuration before startup. Report the key without its value. Check CLI output, stderr and exit status separately. Test concurrent startup, contention and cleanup.
- **Storage.** Use disposable data. Check [migration readiness](/docs/references/technologies/sqlite#run-ordered-migrations), rollback and reopen. Interrupt delivery after commit and inspect the result after restart.
- **Distributed work.** Disconnect one client, change the same fact elsewhere and reconnect. Test delayed, duplicate and out-of-order messages against the [agreement rule](/docs/concepts/local-and-distributed#choose-a-rule-for-concurrent-changes).

::Anchor{id="evaluate-probabilistic-providers"}

For model output, compare versions with the same inputs and explicit quality criteria. Measure failures, latency and cost. A valid schema alone says little about usefulness.

## Make runtime evidence part of the capability

Trace backend operations and failures with Effect spans so a caller can follow work across processes. Hosts own OTLP export and flush at shutdown. Exclude user content and secrets. Limit access and retention.

Check export and retrieval separately. Capture a payload locally, then find a successful operation and an expected failure in [Maple Local](/docs/references/technologies/maple). Follow a trace across services only where context propagates. [The Stack Mono](https://github.com/urban/the-stack-mono) demonstrates [backend tracing](https://github.com/urban/the-stack-mono#inspect-backend-traces). Its browser inspector is separate.

## One command owns the feedback loop

Run focused checks while editing. Run `pnpm check` before commits and handoffs.

```json
{
  "scripts": {
    "check": "pnpm run format && pnpm run lint && pnpm run typecheck && pnpm run test"
  }
}
```

Apply Oxfmt and safe type-aware Oxlint fixes. Check every owned TypeScript program with the supported TSRS and Effect tooling. Build web assets before browser tests. Review repairs, correct failures and rerun. Never bypass hooks, weaken tests or suppress diagnostics.

Maintained projects use [Lefthook](/docs/references/technologies/lefthook) and CI. Preserve partial staging. CI should reject unapplied fixes. Check actual branch rules. The Stack and Mono require a pull request and the GitHub Actions `check` job on `main`. Changing remote settings requires separate authorization.

## Enforce supported architectural boundaries

Resolve imports through workspace exports, relative paths and re-exports, including tests and configuration. Check [dependency ownership](/docs/references/technologies/pnpm#declare-dependencies-where-they-run). Ensure a browser can load its contract without bringing in a database driver and a fixture cannot reach the live transport.

Run valid and invalid examples through the patched lint command without fixes. Match the file, severity and rule for dropped Effects, promises, missing services and unsafe assignments. Include tests as well as production code. An unrelated error proves nothing.

To inspect [Mono's boundary checks](https://github.com/urban/the-stack-mono/blob/main/tests/boundaries.ts), run these commands in Mono.

```sh
pnpm exec vitest run --project node tests/boundaries.test.ts
pnpm test:lint
```

::Anchor{id="keep-iteration-fast-without-losing-coverage"}

Include affected callers whenever a contract changes. If you cache checks, verify invalidation for toolchain, environment and configuration changes. Keep a fresh full run available.
