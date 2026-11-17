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
  - id: deep-modules
    reason: Small, coherent typed contracts let callers use a module without learning its implementation.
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
catalog:
  order: 1
  slugs:
    - typescript
  role: Strict types describe valid data.
---

Use discriminated unions and precise function signatures to express valid possibilities before execution. Validate external input with runtime schemas and assert internal invariants. Test the boundary between valid and invalid data; static types alone cannot establish runtime correctness.

<p class="note">TypeScript 7 describes the compiler generation, not a version ceiling. Resolve the latest stable compiler at execution time and investigate diagnostics migrations rather than silently retaining an older major. Transpilation alone is not a type-checking gate.</p>

## When to use it

**Start here.** For a disposable script, JavaScript with JSDoc and checked inputs may suffice. Keep types direct; avoid speculative generic frameworks.

**Adoption trigger.** Use strict types when maintained code shares data contracts or branches on domain alternatives, so incompatible changes fail before execution.

**Cost to own.** Own compiler configuration and dependency typing; runtime validation remains necessary.
