---
name: TypeScript
target: TypeScript 7
role: Describe valid data and contracts with strict static types.
resources:
  - label: The TypeScript Handbook
    href: https://www.typescriptlang.org/docs/handbook/intro.html
  - label: Narrowing and discriminated unions
    href: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
  - label: TypeScript project references
    href: https://www.typescriptlang.org/docs/handbook/project-references.html
  - label: Declaration files
    href: https://www.typescriptlang.org/tsconfig/declaration.html
catalog:
  order: 1
  slugs:
    - typescript
    - tsrs
  role: Strict TypeScript describes valid data. TSRS checks types. The TypeScript compiler builds published packages.
---

Use strict TypeScript for application code, tests and tools. Derive boundary types from Effect Schema. Validate unknown data as it enters the system. Keep provider-specific types behind the operation.

## Brand domain values

Use distinct brands for IDs, units and validated values a caller relies on. A duration and a byte count can both be numbers. The compiler should catch a swap.

```ts
const Milliseconds = Schema.Int.check(Schema.isGreaterThan(0)).pipe(Schema.brand("Milliseconds"));
const ByteLimit = Schema.Int.check(Schema.isGreaterThan(0)).pipe(Schema.brand("ByteLimit"));
```

Here both limits must be positive integers. The checks establish validity. [Schema.brand](https://effect.website/docs/v4/api/effect/Schema#brand) distinguishes the types. Keep incomplete drafts editable and decode before use. Never cast a primitive to create a brand.

Test invalid input and incompatible assignments separately. If a value crosses a transport or store, round-trip it through that boundary and compare. See [title validation in Notes](/docs/concepts/local-first-application#implement-the-notes-contract).

## Publish TypeScript packages

Use `tsc -b` with project references to build ES modules (ESM) and matching `.d.ts` declarations. Run [TSRS](/docs/references/technologies/tsrs) separately for type checking with `tsrs --noEmit --fast`. A private app that runs from source can skip the package build.

Give each published package a composite build configuration with `declaration: true`, `noEmit: false` and its own output directory. Reference its workspace dependencies so a clean build compiles a library before the CLI that imports it. For Node.js, set `"type": "module"` in `package.json`, use `NodeNext` and include file extensions in relative imports.

Point each public export at its generated JavaScript and declarations. Workspace links can hide missing files. In [project checks](/docs/references/technologies/pnpm#share-one-check), build the packages and install the archives in a temporary project outside the workspace. Call an exported function and check the same call with TSRS. Remove the entry point’s `.d.ts` file from the disposable copy. The JavaScript should still run, and TSRS should report the missing declaration.
