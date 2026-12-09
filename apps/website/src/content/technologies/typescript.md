---
name: TypeScript
target: TypeScript 7
role: Describe valid data and contracts with strict static types.
principles:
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
  role: Strict TypeScript describes valid data; TSRS checks it in Rust with fast mode.
---

Use discriminated unions and precise function signatures to express valid possibilities before execution. Validate external input with runtime schemas and assert internal invariants. Test the boundary between valid and invalid data; static types alone cannot establish runtime correctness.

TypeScript 7 describes the compiler generation, not a version ceiling. Resolve the latest stable compiler at execution time and investigate diagnostics migrations rather than silently retaining an older major. Transpilation alone is not a type-checking gate. Prefer [tsrs fast mode](/docs/references/technologies/tsrs) for full-program checking, with a supported Effect/Oxlint combination and the documented temporary compatibility exception.

## When to use it

**Start here.** Use strict TypeScript for target application code. Model capability inputs, outcomes, expected failures, and dependencies directly; derive boundary types from runtime schemas where supported.

**Adoption trigger.** Required for every Stack application. Keep contracts independent of provider types so incompatible agreement changes surface in producer and consumer checks.

**Cost to own.** Own compiler configuration and dependency typing; runtime validation remains necessary.
