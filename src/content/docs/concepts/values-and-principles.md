---
title: Values and principles
description: Choose a design you can explain, change and verify.
section: Start here
order: 1
---

We value clarity, confidence, fast feedback and simplicity. When these compete, **protect what the user relies on first**. Rule out choices that lose work, expose private data or claim success too soon. Prefer the simplest remaining design you can test and reverse.

When the options still look equal, follow the project's convention. Ask the people affected before changing what they can lose, disclose or rely on.

::Anchor{id="specifications"}

## Separate specifications from implementations

Write down what an operation accepts, returns, changes and exposes. Show who may call it, what can fail and which services it needs. Keep [declarations and examples](/docs/concepts/application-composition#write-the-specification-first) readable without opening the implementation.

A new retry can duplicate a purchase without changing a type. Review behavior as well as signatures. A private helper usually needs only its inferred type.

## Preserve the ability to change

Test a boundary against a real change. Could a second interface use the same rule? Could a storage provider change without altering the result? If a replacement changes what success means, review the contract with its callers first.

::Anchor{id="contracts"}
::Anchor{id="shared-understanding"}

## Program against contracts and compose implementations

Name a capability in the user's language. A search caller needs to know how fresh the results are. The host chooses the index. This lets a reviewer compare providers against the same promise.

::Anchor{id="functional-composition"}
::Anchor{id="deep-modules"}

## Compose deep capabilities

Give callers a small API that hides work they would otherwise repeat. A player can own buffering and cleanup behind play, pause and stop. Keep calculations such as playback position in plain functions.

::Anchor{id="explicit-behavior"}
::Anchor{id="bounded-work"}

## Give behavior and resources clear owners

Choose the shortest lifetime that covers the work. A window can own playback. A download that continues after the window closes needs a longer-lived owner. Give that owner limits on time, retries and concurrent work.

For [shared state](/docs/concepts/local-and-distributed), identify who can accept each change or how independent changes combine.

::Anchor{id="valid-states"}

## Make illegal states unrepresentable

Use [branded types](/docs/references/technologies/typescript#brand-domain-values) to keep distinct IDs and units apart. Model states that permit different actions. A queued report can be cancelled before dispatch. A delivered report needs a separate withdrawal policy.

::Anchor{id="early-feedback"}
::Anchor{id="trustworthy-system"}

## Build discipline into the feedback loop

Choose the [fastest check](/docs/concepts/automated-checks) that can catch the mistake. A type check catches swapped IDs. Recovering a file after a crash takes a real restart. If the release is too large to verify, reduce its scope.

::Anchor{id="earned-complexity"}

## Make complexity earn its place

Start with a module. Add a package to enforce a dependency boundary, a process to isolate work or a service when other participants need an independent owner. Name the new failure each boundary introduces and who will handle it.

## Further reading

[Adam Rankin on reviewing changes](https://www.youtube.com/watch?v=Zk8ceP_1vUY&t=520s) informed the focus on specifications. John Ousterhout's _A Philosophy of Software Design_ describes deep modules.
