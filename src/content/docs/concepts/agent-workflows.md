---
title: Agent workflows
description: Decide what an agent may request, who can approve it and how to recover after interruption.
section: Concepts
order: 4
---

An agent can prepare a report without permission to publish it. If publication requires human review, approval covers the exact report and audience the reviewer saw. Changing either requires a new decision.

## Specify the tools before their handlers

Declare the tool's inputs, outcomes and failures separately from its handler. For a reviewed change, expose request and status to the agent. The trusted host owns credentials, decision tokens, writes and delivery.

| Fact      | Who establishes it                                                  |
| --------- | ------------------------------------------------------------------- |
| Requested | The host accepted a proposal under a stable request ID.             |
| Approved  | The trusted host authenticated the reviewer and saved one decision. |
| Committed | The writer applied the approved change and recorded a receipt.      |
| Delivered | The destination confirmed receipt, if delivery was required.        |

Bind the decision to the request, reviewer, target, version, exact proposed change and expiry. Enforce approval at the writer even when the agent skips the request tool.

::Anchor{id="choose-a-runtime-for-the-lifetime"}

## Persist the wait

Keep short work in Effect. Use [state transitions](/docs/references/technologies/state-machines) when the next action depends on a decision or a deadline. Persist progress only when the wait must survive the host. Name who resumes it and keep the wait outside the transaction.

For durable coordination, Effect Cluster can resume a [DurableDeferred](https://effect.website/docs/v4/api/effect/workflow/DurableDeferred). Use an absolute expiry so restarting cannot extend permission. Set limits on pending work, retries and tool calls.

Look up the receipt by request ID and show it only to authorized callers. For a new write, check permission, expiry and target version. Commit the receipt, change and required history together. Reconcile [external delivery](/docs/concepts/local-and-distributed) with the original recipient. Old approvals must never gain new powers when a workflow changes.

## Verify restart and replay

Race opposing decisions. Revoke access after approval. Force a receipt failure and check rollback. Stop after commit but before acknowledgment, then restart. The original request should find the committed outcome without repeating the action.

[Mono's optional approval example](https://github.com/urban/the-stack-mono/blob/main/tests/review.test.ts) uses one local runner. An approved rename can still become stale. Only a `Renamed` receipt confirms the write. Both the workflow store and application store can retain proposed titles, even after decline. Restrict access and retention. Multiple runners need separate tests for competing deliveries and recovery.

```sh
pnpm exec vitest run --project node tests/review.test.ts
```

[Adam Rankin on agent tools at Warp](https://www.youtube.com/watch?v=Zk8ceP_1vUY&t=1184s) illustrates how a host exposes selected operations.
