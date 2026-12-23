---
title: Values and principles
description: Choose a design you can explain, change and verify.
section: Start here
order: 1
---

**Protect what the user relies on first.** Ask the people affected before changing what they can lose, disclose or rely on.

::Anchor{id="specifications"}
::Anchor{id="separate-specifications-from-implementations"}
::Anchor{id="contracts"}
::Anchor{id="shared-understanding"}
::Anchor{id="program-against-contracts-and-compose-implementations"}

## Define the promise

Separate specifications from implementations. Keep [declarations and examples](/docs/concepts/application-composition#write-the-specification-first) together. Describe what changes, what stays private and what can fail. A search contract states how fresh results are. The implementation chooses the index.

::Anchor{id="explicit-behavior"}
::Anchor{id="bounded-work"}
::Anchor{id="give-behavior-and-resources-clear-owners"}
::Anchor{id="make-ownership-explicit"}

## Identify the owner

Choose the shortest lifetime that covers the work. A window can own playback. An export that continues after the window closes needs a longer-lived owner. For [shared data](/docs/concepts/local-and-distributed), decide who can confirm a change or how contributions combine.

## Choose the simplest design

Prefer designs you can verify and reverse. Break ties with the project's conventions.

::Anchor{id="valid-states"}
::Anchor{id="make-illegal-states-unrepresentable"}

### Make invalid states difficult to express

Use [distinct types](/docs/references/technologies/typescript#brand-domain-values) for values people could confuse. Model states by the actions they permit. A queued report can be cancelled. Withdrawing a delivered report takes a different operation.

::Anchor{id="earned-complexity"}
::Anchor{id="functional-composition"}
::Anchor{id="deep-modules"}
::Anchor{id="compose-deep-capabilities"}
::Anchor{id="preserve-the-ability-to-change"}

### Make complexity earn its place

Start with a module. Hide repeated work behind a small API. Add a package for a dependency boundary or a process for isolation. Name the new failure it introduces. Review any change to the promise with callers.

::Anchor{id="early-feedback"}
::Anchor{id="trustworthy-system"}
::Anchor{id="build-discipline-into-the-feedback-loop"}
::Anchor{id="verify-what-matters"}

## Verify the result

Choose the [smallest set of checks](/docs/concepts/automated-checks) that exposes each distinct risk. Types catch swapped IDs. Recovering a file after a crash takes a real restart.

::Anchor{id="further-reading"}

---

[Adam Rankin on reviewing changes](https://www.youtube.com/watch?v=Zk8ceP_1vUY&t=520s) informed the focus on specifications. John Ousterhout's _A Philosophy of Software Design_ describes deep modules.
