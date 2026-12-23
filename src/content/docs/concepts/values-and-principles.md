---
title: Values and principles
description: Five principles for choosing a design you can explain, change and verify.
section: Start here
order: 1
---

**Protect what the user relies on first.** Rule out choices that lose work, expose private data or claim success too soon. Prefer the simplest remaining design you can test and reverse. Break ties with the project's conventions. Ask the people affected before changing what they can lose, disclose or rely on.

::Anchor{id="specifications"}
::Anchor{id="separate-specifications-from-implementations"}
::Anchor{id="contracts"}
::Anchor{id="shared-understanding"}
::Anchor{id="program-against-contracts-and-compose-implementations"}

## Define the promise

Separate specifications from implementations. Describe what callers can do, what changes, what stays private and what can fail. Keep [declarations and examples](/docs/concepts/application-composition#write-the-specification-first) together. A search contract should tell callers how fresh the results are. The implementation chooses the index.

::Anchor{id="explicit-behavior"}
::Anchor{id="bounded-work"}
::Anchor{id="give-behavior-and-resources-clear-owners"}

## Make ownership explicit

Choose the shortest lifetime that covers the work. A window can own playback. A download that survives closing the window needs a longer-lived owner responsible for limits and cleanup. For [shared data](/docs/concepts/local-and-distributed), decide who can confirm a change or how independent contributions combine.

::Anchor{id="valid-states"}
::Anchor{id="make-illegal-states-unrepresentable"}

## Make invalid states difficult to express

Use [distinct types](/docs/references/technologies/typescript#brand-domain-values) for values people could confuse. Model states by the actions they permit. A queued report can be cancelled before dispatch. Withdrawing a delivered report takes a different operation.

::Anchor{id="earned-complexity"}
::Anchor{id="functional-composition"}
::Anchor{id="deep-modules"}
::Anchor{id="compose-deep-capabilities"}
::Anchor{id="preserve-the-ability-to-change"}

## Make complexity earn its place

Start with a module. Hide work callers would otherwise repeat, like buffering and cleanup behind a player's controls. Add a package for a dependency boundary or a process for isolation. Name the new failure it introduces. If changing providers changes the promise, review the contract with callers first.

::Anchor{id="early-feedback"}
::Anchor{id="trustworthy-system"}
::Anchor{id="build-discipline-into-the-feedback-loop"}

## Verify what matters

Pick the [fastest check](/docs/concepts/automated-checks) that can expose the mistake. Types catch swapped IDs. Recovering a file after a crash takes a real restart. If a release is too large to verify, reduce its scope.

::Anchor{id="further-reading"}

---

[Adam Rankin on reviewing changes](https://www.youtube.com/watch?v=Zk8ceP_1vUY&t=520s) informed the focus on specifications. John Ousterhout's _A Philosophy of Software Design_ describes deep modules.
