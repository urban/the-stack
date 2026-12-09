import { expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";
import manifest from "../package.json";

const root = fileURLToPath(new URL("../", import.meta.url));

function run(args: string[]) {
  const result = spawnSync("pnpm", args, {
    cwd: root,
    env: { ...process.env, TSRS_FAST: "1" },
    encoding: "utf8",
    timeout: 20_000,
  });
  if (result.error) throw result.error;
  return { status: result.status, output: result.stdout + result.stderr };
}

test("Rust type-aware and Effect rules reject mistakes and accept corrections", () => {
  const directory = mkdtempSync(join(root, "apps/website/src/tsrs-verification-"));
  const file = join(directory, "program.ts");
  const args = [
    "exec",
    "effect-tsgo",
    `--tsrs-lint=${manifest.devDependencies.tsrs}`,
    "oxlint",
    "--type-aware",
    "--format=agent",
    relative(root, directory),
  ];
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
        'import { Context, Effect } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} export const work: Effect.Effect<number> = Service;',
      valid:
        'import { Context, Effect } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} export const work: Effect.Effect<number, never, Service> = Service;',
    },
    {
      rule: "effecttsgo(missing-layer-context)",
      invalid:
        'import { Context, Layer } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} class Other extends Context.Service<Other, number>()("test/Other") {} export const work: Layer.Layer<Service> = Layer.effect(Service, Other);',
      valid:
        'import { Context, Layer } from "effect"; class Service extends Context.Service<Service, number>()("test/Service") {} class Other extends Context.Service<Other, number>()("test/Other") {} export const work: Layer.Layer<Service, never, Other> = Layer.effect(Service, Other);',
    },
    {
      rule: "effecttsgo(floating-effect-in-vitest)",
      invalid:
        'import { Effect } from "effect"; import { it } from "vitest"; it("work", () => Effect.succeed(1));',
      valid:
        'import { Effect } from "effect"; import { it } from "vitest"; it("work", () => Effect.runPromise(Effect.succeed(1)));',
    },
  ];
  try {
    for (const [index, { invalid }] of cases.entries()) {
      writeFileSync(join(directory, `case-${index}.ts`), invalid);
    }
    const rejected = run(args);
    for (const { rule } of cases) expect(rejected.output, rule).toContain(rule);
    expect(rejected.status, rejected.output).toBe(1);

    for (const [index, { valid }] of cases.entries()) {
      writeFileSync(join(directory, `case-${index}.ts`), valid);
    }
    const accepted = run(args);
    expect(accepted.status, accepted.output).toBe(0);

    // Advisory advice must remain visible without becoming a correctness error.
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

test("full tsconfig checks reject errors even when lint does not select the file", () => {
  // A lint run selecting only its own config cannot replace these complete programs.
  const cases = [
    { base: "tests", config: "tsconfig.json" },
    { base: "apps/website/src", config: "apps/website/tsconfig.json" },
  ];
  for (const { base, config } of cases) {
    const directory = mkdtempSync(join(root, base, "tsrs-coverage-"));
    const file = join(directory, "program.ts");
    const args = ["exec", "tsrs", "--noEmit", "--fast", "-p", config];
    try {
      writeFileSync(file, 'export const value: number = "invalid";');
      const selectedLint = run([
        "exec",
        "effect-tsgo",
        `--tsrs-lint=${manifest.devDependencies.tsrs}`,
        "oxlint",
        "--type-aware",
        "--format=agent",
        "oxlint.config.ts",
      ]);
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
