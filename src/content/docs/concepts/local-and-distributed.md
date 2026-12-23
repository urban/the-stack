---
title: Local and distributed work
description: Decide what can finish offline and what needs agreement across machines.
section: Concepts
order: 1
---

Two inspectors open the same job. Both lose their connection. Can each record an observation? Can both claim sole responsibility for the visit?

**Keep both observations. Confirm only one assignment.** The same application can be local-first for fieldwork and coordinate assignments through a shared service.

Local-first design asks what people can do with their own copy of the data. Distributed design asks how participants cooperate when messages arrive late, arrive twice or never arrive.

## Decide what can finish offline

Ask what the user must be able to do after closing the app or losing a connection. Keep that work on the device. Show what still depends on another participant.

| Action                     | When it succeeds                           | What the user sees offline |
| -------------------------- | ------------------------------------------ | -------------------------- |
| Save a private observation | The device commits it.                     | Saved on this device       |
| Share it with the team     | The team service accepts it.               | Waiting to share           |
| Claim an exclusive job     | The assignment service confirms the claim. | Unable to confirm          |

A cached schedule may be good enough to plan a route. Show when it was last checked. Require a current decision before promising an exclusive assignment.

## Choose a rule for concurrent changes

**Combine independent contributions.** Give each observation a stable ID. Two inspectors can add entries in either order. If they edit the same passage and the changes conflict, keep both versions for review unless the product defines a safe merge.

**Coordinate exclusive decisions.** Have one authority check eligibility and availability and grant the claim in one transaction. All writers must follow that rule, even if the service runs on several machines. A disconnected inspector has to wait. If offline assignment is essential, consider reserving jobs in advance and decide when a lost device's reservation can safely expire.

## Separate a local save from delivery

Keep `recordObservation` and `shareObservation` distinct. A rejected share should leave the private copy intact. If the user requests background delivery, store the destination and pending request with the local change. Only send content the user agreed to share.

A lost reply may follow a successful delivery. Give the request a stable identity. The receiver checks permission and records the identity with the result in one transaction. An identical retry can recover that result. Reject reuse for a different author, destination or submission. Define how long the receiver recognizes duplicates. Beyond that window, reconcile before sending again.

A local transaction cannot confirm another service's side effects. If further work follows receipt, expose its status separately. Give each step a [deadline and recovery policy](/docs/concepts/execution-policies).

## Verify the agreement

- Quit offline and reopen. Private work remains readable and stays private.
- Reconnect two devices. Deliver contributions twice and out of order. Both views converge without duplicates.
- Race two claims and drop the winner's reply. Both clients can discover the single accepted assignment. After reassignment, reject work submitted under the old claim.
- Upgrade the service while a device is offline. Replay an older supported request. If the protocol is incompatible, preserve pending work and explain how to recover.

For a smaller system, [Mono's two local interfaces](/docs/concepts/local-first-application#review-a-lost-reply) show how a lost reply can matter even on one machine.
