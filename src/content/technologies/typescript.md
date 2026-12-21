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
  role: Strict TypeScript describes valid data; TSRS checks it in Rust with fast mode.
---

**Required:** strict TypeScript for application code, tests, and tooling. Use precise inputs, discriminated unions, and exhaustive transitions. Derive boundary types from Effect Schema and decode untrusted values at runtime. Keep provider types behind implementations.

Use TSRS for full-program checking and the supported Effect tooling for editor feedback. Transpilation is not a type-checking gate. Runtime and integration tests establish guarantees types cannot prove. The [architecture](/docs/concepts/application-composition) assigns those guarantees to their owners.

## Brand domain values

**Require distinct brands for domain identifiers, units that must stay separate and values whose validity the next layer relies on.** This prevents an agent from accidentally wiring together two strings or numbers with different meanings. Keep a draft as plain text while the user edits it. Only the rule that establishes validity can produce the accepted value.

Use `Schema` from `effect` to define each value once.

```ts
const exactText = Schema.makeFilter((value: string) => value.isWellFormed());
const NoteId = Schema.NonEmptyString.check(exactText).pipe(Schema.brand("NoteId"));
const NoteRevision = Schema.Int.check(Schema.isGreaterThan(0)).pipe(Schema.brand("NoteRevision"));
const NoteTitle = Schema.String.check(
  exactText,
  Schema.isTrimmed(),
  Schema.isBetweenLength(1, 120),
).pipe(Schema.brand("NoteTitle"));

type NoteId = typeof NoteId.Type;
type NoteRevision = typeof NoteRevision.Type;
type NoteTitle = typeof NoteTitle.Type;
```

Test the round trip, too. Encode an accepted value, send it over the wire, persist it, then decode it again and compare with the accepted value. For example, an emoji can take two UTF-16 code units. Preserve both. Reject an unpaired surrogate before SQLite can replace it and silently change the target or title.

Use [Schema.brand](https://effect.website/docs/v4/api/effect/Schema#brand) to distinguish types. The checks before the brand enforce the runtime rules. Decode untrusted inputs at the CLI, RPC, file or provider boundary. Construct known values through the schema. Never cast a primitive to a brand. A branded ID still needs an ownership or permission check where access is restricted.

In [Mono](https://github.com/urban/the-stack-mono/blob/main/packages/core/src/contract.ts), core trims the draft, checks it with `Schema.is(NoteTitle)` and returns `InvalidTitle` on failure. The store accepts a `NoteTitle`. An ID and a title both encode as strings, but passing one in place of the other fails type checking. Keep the brand through the operation and provider. Revalidate decoded rows. Test invalid raw data and incompatible assignments independently. Mono also gives each schema-backed error class a unique type brand so an object with matching fields cannot silently stand in for the class.
