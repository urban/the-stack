---
title: Local and distributed work
description: Decide what must survive a restart, work offline or require agreement.
section: Concepts
order: 1
---

Two inspectors lose their connection. Both can record observations. Can both claim sole responsibility for the visit?

**Keep both observations. Confirm at most one assignment.** The same product can support local work and require agreement for a shared decision.

## Decide what can finish offline

Ask three independent questions about each action.

| Question                                          | What changes the design?                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Durability.** What must survive a restart?      | A scratch calculation can stay in memory. A saved annotation needs durable storage.                                      |
| **Availability.** What must work offline?         | A reader needs a local copy to open a document offline. A server can finish an accepted export after the browser closes. |
| **Coordination.** Which decisions need agreement? | Independent observations can merge later. Two people cannot both hold the same exclusive assignment.                     |

A cached schedule may suffice to plan a route. Show when it was last checked. It cannot prove a job is still available.

## Choose a rule for concurrent changes

**Combine independent contributions.** Give observations stable IDs so repeated delivery adds each once. When edits conflict, preserve both versions for review unless the product defines a safe merge.

**Coordinate exclusive decisions.** At most one claimant can succeed. By default, one authority checks eligibility and grants an available job atomically. Disconnected clients must wait.

If claims must work offline, allocate exclusive rights before disconnection. Only the designated holder can grant the claim, once, even after restart. Reassign only when the previous holder can no longer act. Every writer must enforce the same rule.

## Separate a local save from delivery

A private save succeeds when the device commits it. Sharing succeeds when the intended recipient accepts it. A rejected share leaves the private copy intact. For background delivery, save the approved content, destination and pending request together. Show pending work separately.

For a delivery that could create duplicates after a lost reply, give the request a stable identity. The receiver checks permission and records the change and outcome together. Return the original result for an authorized identical retry. Reject reuse for a different author, destination or submission. Define when duplicate recognition expires. Reconcile beyond that window.

A local transaction cannot confirm another service's side effects. Expose later steps separately and bound [waiting and retries](/docs/concepts/execution-policies).

## Verify the agreement

- Reopen offline. Private work remains readable and private.
- Reconnect two devices. Deliver observations twice and out of order. Both views converge without duplicates.
- Race claims and drop the winner's reply. Recover one winner. Reject old rights after reassignment.
- Replay an older supported request after upgrade. Preserve pending work if versions are incompatible.

See [how Notes handles a lost reply](/docs/concepts/local-first-application#review-a-lost-reply) even when both interfaces run on one machine.
