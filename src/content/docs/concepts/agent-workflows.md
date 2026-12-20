---
title: Agent workflows
description: Give agents narrowly scoped Effect tools and persist human decisions across restarts with Effect Cluster.
section: Concepts
order: 6
---

An agent proposes a rename and asks a person to approve it. The person may respond tomorrow, after the process has stopped. The application needs to remember the exact proposal, accept a decision from the assigned reviewer and prevent an earlier approval from authorizing a changed action.

Use an Effect workflow when progress must survive the process. In an agent harness, the host can expose selected workflow operations as tools. [Adam Rankin describes this pattern at Warp](https://www.youtube.com/watch?v=Zk8ceP_1vUY&t=1184s). Mono demonstrates it with a local Effect Cluster runner and an Effect AI toolkit. You can exercise the example without a model, network service or live Notes database.

## Specify the tools before their handlers

Read [the workflow and tool specifications](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/review.ts) first. The host supplies a validated proposal with a request ID, reviewer ID, note ID, expected revision, normalized title and expiry. The IDs have distinct brands. A change to any of these fields gives the workflow a different execution identity.

| Operation       | Caller and guarantee                                                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RequestReview` | The agent requests review of the bound proposal. Repeating the request addresses the same execution. Acknowledgment means the request was submitted. |
| `ReviewStatus`  | The agent reads the outcome for that proposal. Waiting, unknown, failed, declined and expired all leave the action blocked.                          |
| `decideReview`  | A trusted host checks the assigned human, waiting state and expiry before recording a decision. This operation is absent from the agent toolkit.     |

Choose the tools and the permitted target for each session. Keep credentials, arbitrary workflow invocation, completion tokens and administrative operations out of model inputs and results. A tool schema can constrain arguments. The host must still establish identity and enforce authority. A mandatory approval must hold even if the model never asks for it.

## Persist the wait

Define the human decision as a [DurableDeferred](https://effect.website/docs/v4/api/effect/workflow/DurableDeferred). It names a value that a workflow can await and another authorized operation can complete later.

```ts
const Decision = Schema.Literals(["Approved", "Declined"]);
const humanDecision = DurableDeferred.make("HumanDecision", { success: Decision });
```

1. The harness binds the proposal to the toolkit. The request tool starts the workflow with a deterministic idempotency key. It can return while the workflow waits.
2. The [workflow implementation](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/review-handlers.ts) races `DurableDeferred.await(humanDecision)` against a `DurableClock` deadline. The absolute expiry belongs to the proposal so a restart cannot renew it.
3. The trusted handler derives the completion token from the workflow and exact proposal. After checking the reviewer, it calls `DurableDeferred.succeed` with the human's answer. Declining is a valid decision. A timeout produces a separate expired outcome.
4. The caller reads the recorded outcome. Before a real write, recheck permission, expiry, current revision and the proposed values. Make acceptance and consumption of the approval atomic where required. Reconcile an uncertain result before repetition.

Mono stops at recording and observing the decision. Its test supplies the reviewer identity. A deployed host needs authentication, a review interface, access controls and a retention policy for stored proposals and replies. Treat titles in workflow storage as user data. Avoid putting them in telemetry.

## Choose a runtime for the lifetime

Keep a short operation in Effect. Use explicit transitions for coordinated phases. A workflow that waits for people, timers or external events needs persisted progress and a restart owner. When work is ordered per device or session, consider a keyed Cluster entity with a durable mailbox. Specify ordering, capacity and duplicate handling for that key.

Mono's [optional host](https://github.com/urban/the-stack-mono/blob/main/packages/host/src/review.ts) supplies [ClusterWorkflowEngine](https://effect.website/docs/v4/api/effect/cluster/ClusterWorkflowEngine) over [SingleRunner](https://effect.website/docs/v4/api/effect/cluster/SingleRunner). A dedicated SQLite file stores messages and replies. Runner membership can live in memory for this single process. The normal Notes app starts no Cluster services. Multi-runner deployment requires its own coordination and recovery tests.

A harness can also offer bounded durable sleeps or child workflows as tools. Give each a narrow purpose, a deadline and a shared budget for fan-out, attempts and cost. Keep waits outside database transactions. Pin and verify these evolving APIs against the chosen Effect release.

## Verify restart and replay

From the root of The Stack Mono, run the [approval test](https://github.com/urban/the-stack-mono/blob/main/tests/review.test.ts).

```sh
pnpm exec vitest run --project node tests/review.test.ts
```

The test requests review through the toolkit, waits for suspension, closes the runner and opens a new one on the same temporary database. It checks the waiting state, wrong reviewer, changed revision, duplicate delivery, approval, decline and expiry. Advancing a test clock alone cannot establish restart recovery.

If the workflow also performs a real action, interrupt it between the action and its checkpoint. Prove how it recovers without duplicating that action. A durable decision alone gives no such guarantee.
