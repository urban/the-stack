---
name: Vitest
role: Check observable behavior with focused automated tests.
resources:
  - label: Vitest getting started
    href: https://vitest.dev/guide/
  - label: Browser Mode
    href: https://vitest.dev/guide/browser/
  - label: Effect-aware Vitest helpers
    href: https://effect.website/docs/v4/api/vitest
  - label: Effect Arbitrary
    href: https://effect.website/docs/v4/api/effect/Arbitrary
catalog:
  order: 7
  slugs:
    - vitest
  role: Vitest runs Effect-aware, UI, property, integration, and Playwright-backed browser checks.
---

Use Vitest for application tests. Plain assertions cover pure rules. Use schema-derived Arbitrary inputs to explore invariants and `@effect/vitest` for services, controlled clocks and scoped cleanup.

For [UI behavior](/docs/concepts/effect-ui-integration#hand-off-and-verify-workbench-changes), choose the check that exercises the relevant transition, rendering or command. Use Vitest Browser Mode with Playwright for real browser behavior.

[Match the test to the failure](/docs/concepts/automated-checks#which-check-would-expose-it). Verify provider guarantees against the real provider and include affected consumers when contracts change.

## Challenge a check

In an isolated copy, run the focused test, introduce one plausible fault and rerun it. Confirm it fails for the expected reason. Restore the implementation and verify the final suite. If the fault survives, strengthen the assertion or input before adding another test.

A function that trims a label should give the same result if you run it twice. Returning the input unchanged or always returning an empty string also passes that test. Check what must survive instead.

```ts
import { expect, it } from "@effect/vitest";
import { Arbitrary, Effect, Schema } from "effect";

const normalize = (input: string) => input.trim();

it.effect("removes outer whitespace and preserves the label", () =>
  Effect.gen(function* () {
    const result = yield* Arbitrary.checkEffect(Arbitrary.schema(Schema.String), (text) => {
      const label = "[" + text + "]";
      return normalize(" \t" + label + "\n ") === label;
    });
    expect(result).toMatchObject({ _tag: "Passed" });
  }),
);
```

The brackets keep any generated whitespace inside the label. Even empty generated text gives a nonempty expected result. Replace `input.trim()` with `input`, then with `""`. Both should fail on the first input.
