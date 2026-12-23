---
name: TypeScript
target: TypeScript 7
role: Describe valid data and contracts with strict static types.
principles:
  - id: specifications
    reason: Branded inputs and explicit public signatures show reviewers precisely which values each operation accepts.
  - id: valid-states
    reason: Unions make alternatives explicit rather than permitting contradictory flags.
  - id: early-feedback
    reason: Editor diagnostics and a type-checking gate catch mistakes before runtime.
  - id: functional-composition
    reason: Typed inputs and outputs make small functions easier to compose safely.
  - id: contracts
    reason: Application-owned contracts let callers depend on supported behavior while providers evolve behind the boundary.
resources:
  - label: The TypeScript Handbook
    href: https://www.typescriptlang.org/docs/handbook/intro.html
    description: Start with the language and its type system.
  - label: Narrowing and discriminated unions
    href: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
    description: Learn to model alternatives and check exhaustive handling.
related:
  - effect
  - effect-tsgo
  - tsrs
catalog:
  order: 1
  slugs:
    - typescript
    - tsrs
  role: Strict TypeScript describes valid data. TSRS checks the program.
---

Use strict TypeScript for application code, tests and tools. Derive boundary types from Effect Schema. Validate unknown data as it enters the system. Keep provider-specific types behind the operation.

## Brand domain values

Use distinct brands for IDs, units and validated values a caller relies on. A duration and a byte count can both be numbers. The compiler should catch a swap.

```ts
const Milliseconds = Schema.Int.check(Schema.isGreaterThan(0)).pipe(Schema.brand("Milliseconds"));
const ByteLimit = Schema.Int.check(Schema.isGreaterThan(0)).pipe(Schema.brand("ByteLimit"));
```

Here both limits must be positive integers. The checks establish validity. [Schema.brand](https://effect.website/docs/v4/api/effect/Schema#brand) distinguishes the types. Keep incomplete drafts editable and decode before use. Never cast a primitive to create a brand.

Test invalid input and incompatible assignments separately. Encode an accepted value, send it through the actual transport and store, then decode and compare. [Mono's contract](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/contract.ts) shows why this matters for text that a driver could silently alter.
