---
name: TypeScript
target: TypeScript 7
role: Describe valid data and contracts with strict static types.
resources:
  - label: The TypeScript Handbook
    href: https://www.typescriptlang.org/docs/handbook/intro.html
  - label: Narrowing and discriminated unions
    href: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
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

Test invalid input and incompatible assignments separately. If a value crosses a transport or store, round-trip it through that boundary and compare. See [text validation in Mono](/docs/concepts/local-first-application#implement-the-notes-contract).
