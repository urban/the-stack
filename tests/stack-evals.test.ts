import pins from "../skills/stack-setup/assets/defaults/versions.json";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { compare, grade } from "../evals/stack-setup/grade";

const minimal = (parent: string, session: string) => {
  const run = join(parent, session);
  const project = join(run, "project");
  const defaults = "skills/stack-setup/assets/defaults";
  const write = (file: string, data: unknown) =>
    writeFileSync(join(project, file), JSON.stringify(data));
  mkdirSync(join(project, "apps/cli"), { recursive: true });
  mkdirSync(join(project, "tooling/defaults"), { recursive: true });
  write("../inputs.json", {
    scenario: "minimal-cli",
    session,
    model: "fixture",
    revision: "1".repeat(40),
    settings: "test",
  });
  const esm = { private: true, type: "module" };
  write("package.json", {
    ...esm,
    name: "convert",
    packageManager: pins.packageManager,
    devDependencies: Object.fromEntries(
      (
        [
          "typescript",
          "@cloudflare/oxlint-config",
          "@effect/tsgo",
          "tsrs",
          "oxfmt",
          "oxlint",
          "vitest",
          "lefthook",
        ] as const
      ).map((key) => [key, pins.devDependencies[key]]),
    ),
    scripts: {
      format: "oxfmt --write .",
      lint: "effect-tsgo oxlint",
      typecheck: "tsrs",
      test: "vitest run",
      check: "pnpm format && pnpm lint && pnpm typecheck && pnpm test",
    },
  });
  write("apps/cli/package.json", {
    ...esm,
    name: "@convert/cli",
    dependencies: {
      effect: pins.dependencies.effect,
      "@effect/platform-node": pins.dependencies.effect,
    },
  });
  write("pnpm-lock.yaml", { lockfileVersion: "9.0" });
  write("pnpm-workspace.yaml", { packages: ["apps/*"] });
  for (const file of readdirSync(defaults))
    writeFileSync(
      join(project, "tooling/defaults", file.replace(/\.txt$/, "")),
      readFileSync(join(defaults, file)),
    );
  write("tsconfig.json", { extends: "./tooling/defaults/tsconfig.json" });
  for (const name of ["oxfmt", "oxlint", "vitest"])
    writeFileSync(
      join(project, name + ".config.ts"),
      'export * from "./tooling/defaults/' + name + '.ts";',
    );
  return { run, write };
};

test("agreement never overrides missing runtime evidence or a wrong architecture", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-eval-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const a = minimal(parent, "a");
  const b = minimal(parent, "b");
  const review = Object.fromEntries(
    ["gate", "tests", "imports", "scope", "invalid", "conversion"].map((k) => [
      k,
      { pass: true, observation: "fixture " + k },
    ]),
  );
  a.write("../review.json", review);
  b.write("../review.json", { ...review, conversion: { pass: true, observation: "" } });
  expect(grade(a.run).failed).toEqual([]);
  expect(grade(b.run).failed).toEqual(["conversion"]);
  expect(compare([grade(a.run), grade(b.run)])).toMatchObject({
    samples: 2,
    passed: 1,
    pairs: 1,
    identicalArchitecture: 1,
  });
  expect(() => compare([grade(a.run), grade(a.run)])).toThrow("Repeated session");
  b.write("apps/cli/package.json", {
    name: "@convert/cli",
    dependencies: { db: "workspace:*", xstate: "5" },
  });
  b.write("tooling/defaults/tsconfig.json", {});
  expect(grade(b.run).failed).toEqual(
    expect.arrayContaining(["dependencies", "boundaries", "extras", "defaults"]),
  );
  expect(compare([grade(a.run), grade(b.run)])).toMatchObject({ identicalArchitecture: 0 });
});
