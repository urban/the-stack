import { expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";
import { version } from "tsrs";
import manifest from "../package.json";

const root = fileURLToPath(new URL("../", import.meta.url));
const lintCommand = ["exec", "effect-tsgo", `--tsrs-lint=${version}`, "oxlint", "--type-aware"];
const effectTest = {
  rule: "effecttsgo(floating-effect-in-vitest)",
  invalid:
    'import { Effect } from "effect"; import { expect, it } from "vitest"; it("work", () => Effect.sync(() => expect(1).toBe(1)));',
  valid: `import { expect, it } from "@effect/vitest";
    import { Effect } from "effect";
    import { HtmlLocator } from "effect/ui/html/testing";
    it.effect("builds a locator", () =>
      Effect.sync(() => expect(HtmlLocator.role("button")).toBeDefined()));`,
};

function run(args: Array<string>) {
  const result = spawnSync("pnpm", args, {
    cwd: root,
    env: { ...process.env, TSRS_FAST: "1" },
    encoding: "utf8",
    timeout: 20_000,
  });
  if (result.error) {
    throw result.error;
  }
  return { status: result.status, output: result.stdout + result.stderr };
}

test("the website lint command uses the installed TSRS backend", () => {
  expect(manifest.scripts["lint:types"].split(" ")).toContain(`--tsrs-lint=${version}`);
});

test("Rust type-aware and Effect rules reject mistakes and accept corrections", () => {
  const directory = mkdtempSync(join(root, "src/tsrs-verification-"));
  const file = join(directory, "program.ts");
  const args = ["run", "lint:types", "--format=agent", relative(root, directory)];
  const cases = [
    {
      rule: "typescript(no-floating-promises)",
      invalid: "export function work() { Promise.resolve(1); }",
      valid: "export async function work() { await Promise.resolve(1); }",
    },
    {
      rule: "effecttsgo(floating-effect)",
      invalid: 'import { Effect } from "effect"; export function work() { Effect.succeed(1); }',
      valid: 'import { Effect } from "effect"; export const work = Effect.succeed(1);',
    },
    {
      rule: "effecttsgo(unsafe-effect-type-assertion)",
      invalid:
        'import { Effect } from "effect"; const original: Effect.Effect<string, "boom"> = Effect.fail("boom"); export const work = original as Effect.Effect<string>;',
      valid:
        'import { Effect } from "effect"; export const work = Effect.fail("boom").pipe(Effect.catch(() => Effect.succeed("handled")));',
    },
    {
      rule: "effecttsgo(promise-in-effect-success)",
      invalid:
        'import { Effect } from "effect"; export const work = Effect.map(Effect.succeed(1), async (value) => value + 1);',
      valid:
        'import { Effect } from "effect"; export const work = Effect.flatMap(Effect.succeed(1), (value) => Effect.promise(async () => value + 1));',
    },
    {
      rule: "effecttsgo(run-effect-inside-effect)",
      invalid:
        'import { Effect } from "effect"; export const work = Effect.gen(function* () { return Effect.runSync(Effect.succeed(1)); });',
      valid:
        'import { Effect } from "effect"; export const work = Effect.gen(function* () { return yield* Effect.succeed(1); });',
    },
    {
      rule: "effecttsgo(effect-fn-implicit-any)",
      invalid:
        'import { Effect } from "effect"; export const work = Effect.fn(function* (value) { return yield* Effect.succeed(value); });',
      valid:
        'import { Effect } from "effect"; export const work = Effect.fn(function* (value: number) { return yield* Effect.succeed(value); });',
    },
    {
      rule: "typescript(no-misused-promises)",
      invalid: "export const work = [1].forEach(async (value) => value + 1);",
      valid: "export const work = Promise.all([1].map(async (value) => value + 1));",
    },
    {
      rule: "effecttsgo(any-unknown-in-error-context)",
      invalid: 'import { Effect } from "effect"; export const work = Effect.fail<unknown>("boom");',
      valid: 'import { Effect } from "effect"; export const work = Effect.fail("boom");',
    },
    {
      rule: "effecttsgo(missing-effect-error)",
      invalid:
        'import { Effect } from "effect"; export const work: Effect.Effect<number> = Effect.fail("boom");',
      valid:
        'import { Effect } from "effect"; export const work: Effect.Effect<number, string> = Effect.fail("boom");',
    },
    {
      rule: "effecttsgo(missing-effect-context)",
      invalid:
        'import { Context } from "effect"; import type { Effect } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} export const work: Effect.Effect<number> = Service;',
      valid:
        'import { Context } from "effect"; import type { Effect } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} export const work: Effect.Effect<number, never, Service> = Service;',
    },
    {
      rule: "effecttsgo(missing-layer-context)",
      invalid:
        'import { Context, Layer } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} class Other extends Context.Service<Other, number>()("test/Other") {} export const work: Layer.Layer<Service> = Layer.effect(Service, Other);',
      valid:
        'import { Context, Layer } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} class Other extends Context.Service<Other, number>()("test/Other") {} export const work: Layer.Layer<Service, never, Other> = Layer.effect(Service, Other);',
    },
    effectTest,
    {
      rule: "effecttsgo(unsafe-effect-type-assertion)",
      invalid: `import { Context, Effect } from "effect";
        class Index extends Context.Service<Index, string>()("test/Index") {}
        export const value = Effect.map(Index, (index) => index.length) as Effect.Effect<number>;`,
      valid: `import { Context, Effect, Layer } from "effect";
        class Index extends Context.Service<Index, string>()("test/Index") {}
        const live = Layer.succeed(Index, "article");
        export const value = Effect.map(Index, (index) => index.length).pipe(Effect.provide(live));`,
    },
    {
      rule: "typescript(no-explicit-any)",
      invalid: "export const read = (input: any) => String(input);",
      valid: "export const read = (input: string) => input.trim();",
    },
    {
      rule: "typescript(no-unsafe-argument)",
      invalid: 'export const value = Math.abs(JSON.parse("0"));',
      valid: 'export const value = Math.abs(Number("0"));',
    },
    {
      rule: "typescript(no-unsafe-member-access)",
      invalid: 'export const title: unknown = JSON.parse("{}").title;',
      valid: "export const title = (input: {title: string}) => input.title;",
    },
    {
      rule: "typescript(no-unsafe-type-assertion)",
      invalid: "export const title = (input: unknown) => input as string;",
      valid:
        'import { Schema } from "effect"; export const title = Schema.decodeUnknownSync(Schema.String);',
    },
    {
      rule: "typescript(no-unsafe-assignment)",
      invalid: 'export const input = JSON.parse("{}");',
      valid: 'export const input: unknown = JSON.parse("{}");',
    },
  ];
  // Check the same mistakes under the website's source and test overrides.
  const examples = cases.flatMap((example, index) =>
    [`case-${index}.ts`, `case-${index}.test.ts`].map((name) => ({ ...example, name })),
  );
  try {
    for (const { name, invalid } of examples) {
      writeFileSync(join(directory, name), invalid);
    }
    const rejected = run(args);
    for (const { name, rule } of examples) {
      const diagnostics = rejected.output.split("\n").filter((line) => line.includes(`/${name}:`));
      expect(diagnostics.join("\n"), `${name} must reject ${rule}`).toContain(`error ${rule}`);
    }
    expect(rejected.status, rejected.output).toBe(1);
    for (const { name, valid } of examples) {
      writeFileSync(join(directory, name), valid);
    }
    const accepted = run(args);
    expect(accepted.output).not.toContain("effecttsgo(unstable-api-usage)");
    expect(accepted.output).not.toContain("effecttsgo(experimental-api-usage)");
    expect(accepted.status, accepted.output).toBe(0);

    // Oxlint reports this as a warning. The final repository check enforces it.
    writeFileSync(
      file,
      'import { Effect } from "effect"; export const work = Effect.try(() => "value");',
    );
    const warning = run(args);
    expect(warning.output).toContain("warning effecttsgo(effect-try-without-catch)");
    expect(warning.status, warning.output).toBe(0);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 30_000);

test("stack-setup accepts Effect tests and rejects dropped Effects without API usage warnings", ({
  onTestFinished,
}) => {
  const directory = mkdtempSync(join(root, "src/stack-setup-lint-"));
  onTestFinished(() => rmSync(directory, { recursive: true, force: true }));
  const assets = join(root, "skills/stack-setup/assets");
  const config = join(directory, "oxlint.config.ts");
  const file = join(directory, "program.test.ts");
  mkdirSync(join(directory, "tooling/defaults"), { recursive: true });
  copyFileSync(
    join(assets, "defaults/oxlint.ts.txt"),
    join(directory, "tooling/defaults/oxlint.ts"),
  );
  writeFileSync(config, 'export { default } from "./tooling/defaults/oxlint.ts";');
  const args = [
    ...lintCommand,
    "--format=agent",
    "--config",
    relative(root, config),
    relative(root, file),
  ];
  writeFileSync(file, effectTest.valid);
  const valid = run(args);
  expect(valid.status, valid.output).toBe(0);
  expect(valid.output).not.toContain("effecttsgo(unstable-api-usage)");
  expect(valid.output).not.toContain("effecttsgo(experimental-api-usage)");

  writeFileSync(file, effectTest.invalid);
  const invalid = run(args);
  expect(invalid.status, invalid.output).toBe(1);
  expect(invalid.output).toContain(`error ${effectTest.rule}`);
}, 30_000);

test("the typecheck covers website and test files even when lint does not select them", () => {
  for (const base of ["tests", "src"]) {
    const directory = mkdtempSync(join(root, base, "tsrs-coverage-"));
    const file = join(directory, "program.ts");
    const args = ["run", "typecheck"];
    try {
      writeFileSync(file, 'export const value: number = "invalid";');
      const selectedLint = run([...lintCommand, "--format=agent", "oxlint.config.ts"]);
      expect(selectedLint.status, selectedLint.output).toBe(0);
      const rejected = run(args);
      expect(rejected.output).toContain("TS2322");
      expect(rejected.output).toContain(relative(root, file));
      expect(rejected.status, rejected.output).toBe(2);
      writeFileSync(file, "export const value: number = 1;");
      const accepted = run(args);
      expect(accepted.status, accepted.output).toBe(0);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
}, 30_000);
