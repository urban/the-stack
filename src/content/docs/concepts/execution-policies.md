---
title: Execution policies
description: Specify when an Effect runs, which failures permit another attempt and what callers can recover.
section: Concepts
order: 5
---

A change to a client Layer can turn one request into three without changing the operation's type. Review the execution policy alongside the [specification](/docs/concepts/application-composition#write-the-specification-first). State what may run again, who decides, how long the caller waits and what happens when time runs out.

## Keep work lazy

Building a description of work should start no I/O. Put each attempt inside the Effect so a retry performs fresh work. For example, wrap a Promise-returning function in a thunk passed to `Effect.tryPromise` and pass its cancellation signal through. Retrying an Effect that waits on a previously started Promise keeps observing the same attempt.

Use `Effect.gen` for a sequence and `Effect.fn` for a named operation with arguments. Use `Effect.suspend` when choosing or constructing the next Effect itself must wait for execution. Run the assembled program at a host boundary. Leave deterministic rules as plain functions.

## Separate retry from fallback

Suppose a read can return `Busy` or `Forbidden`. The primary gets three attempts in total. Wait 100 ms and then 200 ms on `Busy`. Only a final `Busy` permits one call to an equivalent backup. Stop on `Forbidden`, including when it follows a retry. All of this work shares five seconds.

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

The backup sits outside the retried Effect. Its failures propagate to the caller. Use [Effect.retryOrElse](https://effect.website/docs/v4/api/effect/Effect#retryOrElse) when its schedule and fallback handle every possible failure deliberately. Revisit both decisions when an operation gains another typed failure. [Lucas Barake's backup example](https://www.youtube.com/watch?v=Kb73OC6omIA&t=457s) has only one expected failure.

Keep one owner for the total limit. Three workflow attempts around three client attempts can send nine requests. Include waits, fallback and any server-requested delay in the budget. If the server asks for a longer wait than remains, stop without sending early. The workflow decides what to do after the operation ends.

For a write, establish repeat safety before applying this pattern. [Losing a create reply](/docs/concepts/local-first-application#review-a-lost-reply) can leave a committed record. Reconcile the outcome or use a stable request identity with atomic deduplication. Retrying against another provider also requires compatible authority, disclosure, ordering and acceptance guarantees.

## Decode an HTTP response in stages

Configure the shared client once per host or session scope. Set the origin, headers and accepted status policy there. Supply a specialized Layer for repeat-safe lookups. Keep the live transport, credentials and choice of backup at the host. The adapter translates provider responses into a narrow capability contract.

[Barake's export dashboard](https://www.youtube.com/watch?v=UfLe77hKFK0&t=143s) illustrates why status, JSON parsing, Schema decoding and product meaning are distinct decisions. Here is one policy for that dashboard.

| Response                        | What the caller learns                                               |
| ------------------------------- | -------------------------------------------------------------------- |
| 200 with a recognized status    | Return the decoded value. Only `ready` means the export finished.    |
| 404 with a text body            | Return missing for this item when the endpoint defines 404 that way. |
| 200 with a null status          | Return invalid data for this item.                                   |
| 200 with malformed JSON         | Propagate a body decoding failure.                                   |
| No response or a persistent 503 | Propagate the remaining failure after any permitted retries.         |

Use `HttpClient.filterStatusOk` when only 2xx responses are accepted. Check that a response exists before interpreting its status. Read the body with a size bound appropriate to the provider, then decode unknown data with Schema. Put the decoder beside its wire schema. A TypeScript annotation cannot validate a server response.

Three details matter when composing the [Effect HTTP client](https://effect.website/docs/v4/api/effect/http/HttpClient).

- `HttpClient.retryTransient` already classifies some failures as transient. Its `while` option can add eligible errors. To restrict retries to a smaller set, use an explicit predicate on `Effect.retry` over the selected attempt.
- Give rejected responses a release path before retry, backoff or per-item recovery. Keep an accepted response open until its body is consumed or cancelled.
- A client timeout can end when headers arrive. Put the operation deadline around attempts, waits, reading the body and decoding when callers need the complete answer. A retry count alone cannot bound a `Retry-After` wait.

## Decide which failures belong to one item

Recover at the narrowest boundary that understands a failure. In the dashboard, catch a schema error per item with `Effect.catchTag`. Use `Effect.catchIf` to recognize a response with status 404. Leave unrelated failures visible. A catch-all returning “missing” would conceal outages.

Specify whether the batch fails on an unhandled error, preserves input order or permits partial results. Keep work sequential when order of execution matters. For independent reads, give `Effect.forEach` a finite concurrency limit. Decide whether the deadline covers each item, the whole collection or both. Returning results in input order does not serialize side effects.

## Test what crosses the boundary

Run `pnpm exec vitest run --project node packages/core/src/http-policy.test.ts` in Mono. This [synthetic HTTP example](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/http-policy.test.ts) exercises a repeat-safe read independently of the Notes client. It makes no external requests.

- Construct a lookup and observe zero calls. After the first 503, advance controlled time by 100 ms and then 200 ms. Each rejected response is released before another attempt. Interrupting backoff prevents the next call.
- Give the same lookup a 30-second `Retry-After` or stall its body after headers. One five-second deadline covers waits, attempts and decoding. Check that no late retry starts and that the stalled stream is cancelled.
- Limit the body to 4 KiB before accepting JSON. With two concurrent lookups, preserve result order and recover missing or invalid items. Malformed JSON still fails the operation.

Separate fallback cases cover success on the last attempt, exhausted retries and refusal. A refusal even after `Busy` never reaches the backup. Select budgets for your provider. Verify actual transport cancellation separately, as in the [Notes loopback test](/docs/concepts/local-first-application#handle-conflicts-late-results-and-uncertainty).
