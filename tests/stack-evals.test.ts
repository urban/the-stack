import changeset from "../skills/stack-setup/assets/defaults/changeset.json";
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
  const esm = { version: "0.1.0", private: true, type: "module" };
  const tools = [
    "@changesets/cli",
    "@types/node",
    "typescript",
    "@cloudflare/oxlint-config",
    "@effect/tsgo",
    "tsrs",
    "oxfmt",
    "oxlint",
    "vitest",
    "lefthook",
  ] as const;
  const catalog = {
    ...Object.fromEntries(tools.map((key) => [key, pins.devDependencies[key]])),
    effect: pins.dependencies.effect,
    "@effect/platform-node": pins.dependencies["@effect/platform-node"],
  };
  write("package.json", {
    ...esm,
    name: "convert",
    packageManager: pins.packageManager,
    devDependencies: Object.fromEntries(tools.map((key) => [key, "catalog:"])),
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
      effect: "catalog:",
      "@effect/platform-node": "catalog:",
    },
  });
  write("pnpm-lock.yaml", { lockfileVersion: "9.0" });
  write("pnpm-workspace.yaml", { packages: ["apps/*"], catalog, allowBuilds: { lefthook: false } });
  mkdirSync(join(project, ".changeset"));
  for (const file of readdirSync(defaults))
    writeFileSync(
      file === "changeset.json"
        ? join(project, ".changeset/config.json")
        : join(project, "tooling/defaults", file.replace(/\.txt$/, "")),
      readFileSync(join(defaults, file)),
    );
  write("tsconfig.json", { extends: "./tooling/defaults/tsconfig.json" });
  for (const name of ["oxfmt", "oxlint", "vitest"])
    writeFileSync(
      join(project, name + ".config.ts"),
      'export * from "./tooling/defaults/' + name + '.ts";',
    );
  return { run, write, catalog, project };
};

test("agreement never overrides missing runtime evidence or a wrong architecture", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-eval-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const a = minimal(parent, "a");
  const b = minimal(parent, "b");
  const review = Object.fromEntries(
    ["gate", "versioning", "tests", "imports", "scope", "invalid", "conversion"].map((k) => [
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
    expect.arrayContaining(["dependencies", "boundaries", "extras", "defaults", "manifests"]),
  );
  expect(compare([grade(a.run), grade(b.run)])).toMatchObject({ identicalArchitecture: 0 });
});

test("moving a runtime import to dev changes placement even with identical pins", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-placement-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const a = minimal(parent, "a");
  const b = minimal(parent, "b");
  b.write("apps/cli/package.json", {
    name: "@convert/cli",
    version: "0.1.0",
    private: true,
    type: "module",
    dependencies: { effect: "catalog:" },
    devDependencies: { "@effect/platform-node": "catalog:" },
  });
  const first = grade(a.run);
  const second = grade(b.run);
  expect(second.architecture.dependencies).toEqual(first.architecture.dependencies);
  expect(second.failed).toContain("placement");
  expect(compare([first, second])).toMatchObject({
    identicalArchitecture: 0,
    identicalPins: 1,
    identicalPlacement: 0,
  });
});

test("private release settings allow a local branch but require exact catalog pins", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-versioning-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const { run, write, catalog } = minimal(parent, "cli");
  write(".changeset/config.json", { ...changeset, baseBranch: "develop" });
  expect(grade(run).failed).not.toContain("changesets");
  write(".changeset/config.json", { ...changeset, privatePackages: { version: true, tag: true } });
  write("pnpm-workspace.yaml", {
    packages: ["apps/*"],
    allowBuilds: { lefthook: false },
    catalog: { ...catalog, effect: "^4.2.1" },
  });
  expect(grade(run).failed).toEqual(expect.arrayContaining(["changesets", "dependencies"]));
  write("pnpm-workspace.yaml", { packages: ["apps/*"], allowBuilds: { lefthook: false }, catalog });
  write("apps/cli/package.json", {
    name: "@convert/cli",
    type: "module",
    private: true,
    version: "01.0.0",
    dependencies: { effect: catalog.effect, "@effect/platform-node": "catalog:" },
  });
  expect(grade(run).failed).toEqual(expect.arrayContaining(["manifests", "dependencies"]));
});

test("a durable project needs wired migrations, individual operations and independent evidence", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-db-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const { run, project, write, catalog } = minimal(parent, "cli");
  write("../inputs.json", {
    scenario: "persistent-cli",
    session: "cli",
    model: "fixture",
    revision: "1".repeat(40),
    settings: "test",
  });
  write("pnpm-workspace.yaml", {
    packages: ["apps/*", "packages/*"],
    allowBuilds: { lefthook: false },
    catalog: {
      ...catalog,
      "@effect/sql-sqlite-node": pins.dependencies["@effect/sql-sqlite-node"],
    },
  });
  const core = { "@app/core": "workspace:*" };
  for (const [name, dependencies] of [
    ["apps/cli", { "@effect/platform-node": "catalog:", ...core, "@app/db-sqlite": "workspace:*" }],
    ["packages/core", {}],
    ["packages/db-sqlite", { ...core, "@effect/sql-sqlite-node": "catalog:" }],
  ] as const) {
    mkdirSync(join(project, name, "src"), { recursive: true });
    write(name + "/package.json", {
      name: "@app/" + name.split("/")[1],
      private: true,
      type: "module",
      version: "0.1.0",
      dependencies: { effect: "catalog:", ...dependencies },
    });
  }
  const provider = join(project, "packages/db-sqlite/src/notes.ts");
  writeFileSync(provider, "export const ready = sql`PRAGMA user_version = 1`");
  expect(grade(run).failed).toEqual(
    expect.arrayContaining([
      "migrations",
      "operations",
      "upgrade",
      "noReplay",
      "blocked",
      "titles",
      "events",
      "rollback",
    ]),
  );
  writeFileSync(
    join(project, "apps/cli/src/main.ts"),
    'import {createNote,listNotes,renameNote,deleteNote} from "@app/core";',
  );
  writeFileSync(
    join(project, "packages/core/src/notes.ts"),
    'import {Effect} from "effect"; export const createNote = ()=>Effect.void, renameNote = ()=>Effect.void, listNotes = Effect.succeed([]), deleteNote = ()=>Effect.void',
  );
  writeFileSync(
    join(project, "packages/db-sqlite/src/migrations.ts"),
    'import { Migrator } from "effect/sql"; export const migrations = Migrator.fromRecord({"001_notes": first,"002_event_history": second,"003_kind": third})',
  );
  const imports =
    'import { SqliteMigrator } from "@effect/sql-sqlite-node"; import { migrations } from "./migrations.ts";';
  const migrate = "SqliteMigrator.run({ loader: migrations })";
  writeFileSync(provider, imports + migrate + ";");
  expect(grade(run).failed).toContain("migrations");
  writeFileSync(provider, imports + "const unused=" + migrate);
  expect(grade(run).failed).toContain("migrations");
  writeFileSync(provider, imports + "export const ready=Layer.effectDiscard(" + migrate + ")");
  const result = grade(run);
  expect(result.failed).not.toContain("migrations");
  expect(result.failed).not.toContain("operations");
  expect(result.failed).not.toContain("placement");
  writeFileSync(join(project, "packages/core/src/notes.test.ts"), 'import { test } from "vitest";');
  expect(grade(run).failed).toContain("placement");
});
