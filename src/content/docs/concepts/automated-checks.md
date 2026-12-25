---
title: Checks and feedback
description: Choose the smallest set of checks that can expose each distinct failure.
section: Concepts
order: 5
---

::Anchor{id="review-the-change-with-an-agent"}

## What could go wrong?

Compare the [specification](/docs/concepts/application-composition#write-the-specification-first) before and after. Who can act? Which callers change? What gets stored, disclosed or repeated? For a private refactor, name the promise that stays the same.

A transfer illustrates two independent risks. When the caller can retry, check both.

- **Partial write.** Interrupt the transfer after the debit. Reopen the store. Neither balance should change.
- **Duplicate write.** Lose the reply after commit. Retry the same request. Both balances and history should show exactly one transfer.

::Anchor{id="choose-the-check-that-matches-the-failure"}

## Which check would expose it?

Choose the fastest check that can see the mistake. A simulated client can show that a draft survives a timeout. Only the store can show how many writes committed.

| Check                    | Useful for                                             |
| ------------------------ | ------------------------------------------------------ |
| Type tests               | Swapped brands, changed failures or missing services.  |
| Pure and property tests  | Rules that must hold across many inputs.               |
| Controlled services      | Delays, ordering, interruption and cleanup.            |
| Story, Scene and Play    | UI transitions, rendering and command execution.       |
| Real browser or provider | Focus, media, transactions, restarts and process exit. |
| Independent clients      | Conflicts, duplicate delivery and older messages.      |

## When can a test be retired?

Before adding a case or changing a guarantee, ask which caller relies on it, what plausible mistake would break it and where the caller would see the failure. What already catches it? Choose the cheapest reliable check that exposes the difference.

| What the check establishes                                               | What can still fail?                                                                         |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Brands distinguish IDs at typed call sites.                              | Schema can accept malformed external values or decode the wrong field.                       |
| Types constrain failures and required services.                          | The handler can select the wrong error, recovery path or Layer, or leak a resource.          |
| Formal verification checks a model within stated bounds and assumptions. | Real operations can diverge. Check that the implementation enforces the modeled steps.       |
| A property checks a law on generated inputs.                             | The law can accept a broken result. Keep regressions the generator misses or rarely reaches. |
| TestClock exercises controlled timing.                                   | Real deadlines, cleanup and provider behavior can differ.                                    |
| Story, Scene and Play exercise UI behavior.                              | Check focus in a browser and delivery or storage at the provider.                            |
| Traces and DevTools explain a recorded run.                              | Future regressions need a repeatable check.                                                  |

Retire a case when its promise ends or you can name what prevents or detects every consequential failure **after all removals**. Ask what each test catches that the other misses. If unsure, [challenge the surviving check](/docs/references/technologies/vitest#challenge-a-check) or keep the case.

Follow the last use through fixtures, helpers, exports and dependencies. Check package entry points, scripts and dynamic discovery before removing code. A fixture can have no direct callers if the runner discovers it by filename. Run discovery and check that the case still appears. If the retired test was the only caller, remove its private helper and rerun the surviving checks.

::Anchor{id="verify-the-promises-at-their-owner"}

## What evidence establishes success?

Use [Vitest](/docs/references/technologies/vitest) and disposable data. Show the failure and its correction, including affected callers. Report uncertainty. Flag permission changes, transaction risks and possible data loss for human review.

- At a boundary, reject malformed inputs and round-trip accepted values through the actual transport or store.
- At startup, reject invalid configuration without exposing values. Exercise contention and cleanup. For a CLI, check output, errors and exit status separately.
- For [storage changes](/docs/concepts/application-composition#change-stored-data-safely), check rollback and restart. For [shared work](/docs/concepts/local-and-distributed#verify-the-agreement), disconnect and reconnect independent clients.

::Anchor{id="evaluate-probabilistic-providers"}

Compare model versions on fixed inputs with explicit quality criteria. Measure failures, latency and cost.

::Anchor{id="make-runtime-evidence-part-of-the-capability"}

## Require evidence for the changed action

Build the applicable checks into `pnpm check` and CI. Agents must run them and report what happened on the changed path. Missing tools, missing evidence or a failed check block completion. In a read-only review, identify gaps without installing tools or starting services.

- **Unfamiliar Effect API.** Check the [installed version, source and tests](/docs/references/technologies/effect#check-the-installed-version). Verify the project can resolve its references. Cite the behavior you relied on.
- **Backend operation.** Set up [Maple Local](/docs/references/technologies/maple) for development. Verify export and retrieval separately. Retrieve a success and an expected failure. Show how the parent and child spans connect, including when work crosses boundaries. Check that user content and secrets stay out of both the payload and the stored trace. Limit access and retention.
- **Effect UI behavior.** Reproduce the interaction in [Effect UI DevTools](/docs/concepts/effect-ui-integration#inspect-an-interaction). Report the Messages, Model changes, Command outcomes and visible result. Record when a transition issues no Command.

A browser-only calculator needs the UI check. Saving a calculation to a service adds the backend check. Static pages and pure libraries need neither runtime tool.

::Anchor{id="one-command-owns-the-feedback-loop"}
::Anchor{id="enforce-supported-architectural-boundaries"}
::Anchor{id="keep-iteration-fast-without-losing-coverage"}

## Run the checks

Run focused checks while editing and the [root `pnpm check`](/docs/references/technologies/pnpm#share-one-check) before commits and handoffs. Review automatic fixes and rerun after repairs. Never bypass hooks, weaken tests or suppress diagnostics.

See [how to trace a successful rename and a conflict in Notes](/docs/concepts/local-first-application#inspect-checks-and-traces).
