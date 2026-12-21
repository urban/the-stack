---
title: Agent workflows
description: Bind a human decision to one proposed rename and verify the committed result across Effect Cluster restarts.
section: Concepts
order: 6
---

An agent requests permission to rename **Original** to **Roadmap**. The reviewer approves. Before the workflow resumes, someone edits the note. Should the rename still run?

In Mono, approval covers only the reviewed revision. If another edit wins, the writer records `Stale` and leaves that edit intact. Only a `Renamed` receipt confirms that the proposed change committed.

Use a durable workflow when progress must survive the process. A host can expose selected operations as tools, as [Adam Rankin describes at Warp](https://www.youtube.com/watch?v=Zk8ceP_1vUY&t=1184s). Mono's optional harness uses one local Effect Cluster runner and an Effect AI toolkit. Its tests need no model, credentials, external service or live Notes database.

## Specify the tools before their handlers

Read [the workflow and tool specifications](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/review.ts) first. The trusted host decodes a `ReviewRequest` and binds the tools to that proposal. The request ID, reviewer ID, note ID, expected revision, normalized title and absolute expiry together identify the execution and the writer's record. Changing any field requires a new decision. Use distinct branded IDs and verify that the target and title [round-trip unchanged](/docs/references/technologies/typescript#brand-domain-values).

| Operation       | Who can call it | What the result means                                                                          |
| --------------- | --------------- | ---------------------------------------------------------------------------------------------- |
| `RequestReview` | Agent           | `Requested` acknowledges submission. Repeating the exact request addresses the same execution. |
| `ReviewStatus`  | Agent           | Reads status for that proposal. `Unknown` and `Failed` give no authority to act.               |
| `decideReview`  | Trusted host    | Accepts one human decision for a waiting proposal. `Approved` means the decision was saved.    |
| `resumeReview`  | Trusted host    | Delivers the decision or resumes recovery. Poll status for the committed outcome.              |

Keep raw writes, arbitrary workflow invocation, credentials and completion tokens out of the toolkit. Enforce mandatory approval even when the model skips the request tool. The harness supplies the reviewer's identity and a synchronous local permission check. A deployed host must authenticate the human and restrict access to the review interface and stored data.

## Persist the wait

Define the human decision as a [DurableDeferred](https://effect.website/docs/v4/api/effect/workflow/DurableDeferred). The [workflow](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/review-handlers.ts) races the wait against a durable timer. A restart cannot extend the proposal's expiry. Keep the wait outside the database transaction.

```ts
const Decision = Schema.Literals(["Approved", "Declined"]);
const humanDecision = DurableDeferred.make("HumanDecision", { success: Decision });
```

1. At `Waiting`, the host calls `decideReview(proposal, actor, decision)`. The writer checks the assigned reviewer and expiry, plus current permission for approval. One decision wins. A competing decision or an unauthorized approval fails with `ReviewUnavailable`.
2. The host calls `resumeReview(proposal)`. The completion signal wakes the workflow. The [SQLite writer](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/review-storage.ts) reads the exact stored proposal and returns any existing terminal receipt before attempting a change.
3. For a saved approval the writer rechecks permission and expiry, then uses the same `renameNote` operation as the CLI and RPC server to enforce the revision. The rename, history event and receipt commit together. A receipt failure rolls back both writes. `Declined`, `Expired`, `Denied`, `Stale` and `Missing` end the proposal without renaming the note.

Version persisted protocols when their authority changes. Mono replaced the observation-only `ReviewRename` workflow with `ApplyReviewedRename`. Prior approvals cannot authorize the new write.

## Choose a runtime for the lifetime

Keep short operations in Effect. Mono's ordinary server and CLI start no Cluster services. The [optional host](https://github.com/urban/the-stack-mono/blob/main/packages/host/src/review.ts) supplies [ClusterWorkflowEngine](https://effect.website/docs/v4/api/effect/cluster/ClusterWorkflowEngine) over [SingleRunner](https://effect.website/docs/v4/api/effect/cluster/SingleRunner). The harness exercises one runner at a time. Multi-runner deployment needs separate coordination and recovery evidence.

For work ordered by device or session, consider a keyed Cluster entity with a durable mailbox. Specify ordering, capacity and duplicate handling per key. If tools allow durable sleeps or child workflows, limit their purpose and deadline and share a budget for fan-out, attempts and cost. Pin and verify these evolving APIs against the selected Effect release.

Keep both files in the same existing directory across restarts. `cluster.sqlite` stores messages and replies. In `notes.sqlite`, a separate [opt-in migration](https://github.com/urban/the-stack-mono/blob/main/packages/db-sqlite/src/review-migrations.ts) uses `review_migrations` to create `rename_reviews` for proposals, decisions and receipts. Both files can retain proposed titles, even for declined requests. Set access and retention policies for both. Keep titles and tokens out of telemetry and model results.

## Verify restart and replay

From the root of The Stack Mono, run the [approval tests](https://github.com/urban/the-stack-mono/blob/main/tests/review.test.ts).

```sh
pnpm exec vitest run --project node tests/review.test.ts
```

The tests change each field in turn, race opposite decisions, revoke permission and delay delivery beyond expiry. They also force a receipt failure and interrupt a successful rename before its Cluster checkpoint. A fresh runner finds **Roadmap** at revision 2 and exactly one new history event. When Cluster reports completion but an approved record lacks its outcome, status is `Failed`. An absent proposal returns `Unknown`.

Mono gives each Cluster delivery or poll five seconds. A timeout or persistence error surfaces as `StorageFailure` without database details. After an interruption or lost reply, reopen `reviewRuntime(directory, canRename)` with current permissions and check status under the original identity. Repeat an uncertain submission with that same proposal. Use `resumeReview` to redeliver an accepted decision, resume a suspended failure after repair or finish a missing checkpoint. Never infer rollback from a caller timeout.
