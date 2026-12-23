---
title: Execution policies
description: Set limits on attempts, waiting and partial results.
section: Concepts
order: 2
---

A change to an HTTP client can turn one request into three without changing its type. Review how often work runs, what can safely repeat and when the caller stops waiting.

## Keep work lazy

Start I/O inside the Effect. Wrap a Promise-returning call in a thunk with `Effect.tryPromise` and pass its cancellation signal through. Retrying an already started Promise just waits for the same attempt.

## Separate retry from fallback

A retry asks the same provider again. A fallback asks another provider. Check that the alternative has the same authority, privacy and freshness guarantees.

For example, a repeat-safe lookup gets three attempts. Wait 100 ms then 200 ms on `Busy`. Only a final `Busy` allows one call to the backup. A refusal stops the lookup. All attempts share five seconds.

```ts
const lookup = primary.pipe(
  Effect.retry({
    times: 2,
    while: (error) => error._tag === "Busy",
    schedule: Schedule.exponential("100 millis"),
  }),
  Effect.catchTag("Busy", () => backup),
  Effect.timeout("5 seconds"),
);
```

One layer owns the overall budget. Three workflow attempts around three client attempts could send nine requests. Stop if a requested delay exceeds the remaining time. Bound queues and decide how to report overload.

**A timeout ends the wait. The write may have committed.** Reconcile with the owner or retry only when the receiver can [recognize the same request](/docs/concepts/local-and-distributed#separate-a-local-save-from-delivery). A stale read cannot prove the write failed.

## Decode an HTTP response in stages

Check status, bound the body size, parse the body and decode with Schema. A successful status can still carry invalid data. Include backoff, body consumption and decoding in the deadline. Release rejected responses before retrying. Cancel stalled reads.

[Effect HttpClient](https://effect.website/docs/v4/api/effect/http/HttpClient) can classify transient failures. Its `retryTransient` predicate can add eligible errors. To allow only specific tags, use an explicit [Effect retry policy](https://effect.website/docs/v4/api/effect/Effect#retryOrElse).

## Decide which failures belong to one item

An export dashboard can label one item missing when the endpoint defines 404 that way. An outage should remain visible. Catch only the errors the item can handle.

Run dependent steps in sequence. For independent reads, set a finite concurrency limit with `Effect.forEach`. Returning results in input order does not serialize side effects. Decide whether to keep partial results and whether the deadline covers one item or the batch.

## Test what crosses the boundary

With controlled time, count calls and interrupt backoff. With a real transport, stall the body after headers and check cleanup. [Mono's synthetic read](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/http-policy.test.ts) exercises retry and fallback separately from its [single-attempt client](/docs/concepts/local-first-application#handle-conflicts-late-results-and-uncertainty).

```sh
pnpm exec vitest run --project node packages/core/src/http-policy.test.ts
```

Lucas Barake's [backup example](https://www.youtube.com/watch?v=Kb73OC6omIA&t=457s) and [export dashboard](https://www.youtube.com/watch?v=UfLe77hKFK0&t=143s) illustrate these choices.
