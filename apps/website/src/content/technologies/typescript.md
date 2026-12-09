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

**Required:** strict TypeScript for application code, tests, and tooling. Use precise inputs, discriminated unions, and exhaustive transitions. Derive boundary types from Effect Schema and decode untrusted values at runtime. Keep provider types behind implementations.

Use TSRS for full-program checking and the supported Effect tooling for editor feedback. Transpilation is not a type-checking gate. Runtime and integration tests establish guarantees types cannot prove. The [architecture](/docs/concepts/application-composition) assigns those guarantees to their owners.
