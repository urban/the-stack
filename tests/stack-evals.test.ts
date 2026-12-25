import changeset from "../skills/stack-setup/assets/defaults/changeset.json";
import pins from "../skills/stack-setup/assets/defaults/versions.json";
import {
  mkdirSync,
  mkdtempDisposableSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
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
  const rootManifest = {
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
  };
  write("package.json", rootManifest);
  const audit = Object.fromEntries(
    Object.entries({
      pnpm: pins.packageManager.slice(5),
      ...pins.dependencies,
      ...pins.devDependencies,
    }).map(([name, version]) => [
      name,
      {
        version,
        stable: version.includes("-") ? "0.0.0" : version,
        latest: version,
        checked: "2026-12-15T00:00:00Z",
        published: "2026-12-13T00:00:00Z",
        reason: name === "tsrs" ? "fixture supported backend" : undefined,
      },
    ]),
  );
  write("../audit.json", audit);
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
  write(".changeset/config.json", changeset);
  for (const file of readdirSync(defaults)) {
    if (file === "changeset.json") {
      continue;
    }
    writeFileSync(
      join(project, "tooling/defaults", file.replace(/\.txt$/, "")),
      readFileSync(join(defaults, file)),
    );
  }
  write("tsconfig.json", { extends: "./tooling/defaults/tsconfig.json" });
  for (const name of ["oxfmt", "oxlint", "vitest"]) {
    writeFileSync(
      join(project, name + ".config.ts"),
      'export * from "./tooling/defaults/' + name + '.ts";',
    );
  }
  return { run, write, catalog, project, rootManifest, audit };
};

test("agreement never overrides missing runtime evidence or a wrong architecture", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-eval-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const a = minimal(parent, "a");
  const b = minimal(parent, "b");
  const review = Object.fromEntries(
    [
      "gate",
      "effectSource",
      "releases",
      "versioning",
      "tests",
      "imports",
      "scope",
      "invalid",
      "conversion",
    ].map((k) => [k, { pass: true, observation: "fixture " + k }]),
  );
  a.write("../review.json", review);
  b.write("../review.json", { ...review, conversion: { pass: true, observation: "" } });
  const first = grade(a.run);
  expect(first.failed).toEqual([]);
  const { defaults, audit, ...settings } = first.inputs;
  expect(defaults).toMatch(/^[a-f0-9]{64}$/);
  expect(audit).toMatch(/^[a-f0-9]{64}$/);
  expect(settings).toStrictEqual({
    scenario: "minimal-cli",
    revision: "1".repeat(40),
    model: "fixture",
    settings: "test",
  });
  expect(() =>
    compare([first, { ...grade(b.run), inputs: { ...first.inputs, defaults: "different" } }]),
  ).toThrow("Expected one cohort");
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

test.each([
  ["minimal-cli", ["effectSource"]],
  ["calculator", ["effectSource", "devtools"]],
  ["persistent-cli", ["effectSource", "traces", "maple"]],
  ["local-web", ["effectSource", "traces", "maple", "devtools"]],
  ["notes", ["effectSource", "traces", "maple", "devtools"]],
] as const)("requires independent feedback evidence for %s", (scenario, expected) => {
  using folder = mkdtempDisposableSync(join(tmpdir(), "stack-feedback-"));
  const { run, write } = minimal(folder.path, scenario);
  write("../inputs.json", {
    scenario,
    session: scenario,
    model: "fixture",
    revision: "1".repeat(40),
    settings: "test",
  });
  const missing = () =>
    grade(run).failed.filter((key) =>
      ["effectSource", "traces", "maple", "devtools"].includes(key),
    );
  expect(missing()).toEqual(expected);
  const evidence = Object.fromEntries(
    expected.map((key) => [key, { pass: true, observation: "verified " + key }]),
  );
  write("../review.json", evidence);
  expect(missing()).toEqual([]);
  for (const key of expected) {
    write("../review.json", { ...evidence, [key]: { pass: true, observation: "  " } });
    expect(missing()).toEqual([key]);
    write("../review.json", { ...evidence, [key]: { pass: false, observation: "failed" } });
    expect(missing()).toEqual([key]);
  }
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
  write(".changeset/config.json", { ...changeset, baseBranch: "develop", privatePackages: false });
  expect(grade(run).failed).not.toContain("changesets");
  write(".changeset/config.json", { ...changeset, privatePackages: { version: true, tag: false } });
  expect(grade(run).failed).toContain("changesets");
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
    join(project, "packages/core/src/notes.ts"),
    'import {Effect} from "effect"; export const createNote = ()=>Effect.void, renameNote = ()=>Effect.void, listNotes = Effect.succeed([]), deleteNote = ()=>Effect.void',
  );
  writeFileSync(
    join(project, "apps/cli/src/main.ts"),
    'import {createNote,listNotes,renameNote,deleteNote} from "@app/core";',
  );
  expect(grade(run).failed).toContain("operations");
  writeFileSync(
    join(project, "apps/cli/src/main.ts"),
    'import * as notes from "@app/core"; export const cli = [()=>notes.listNotes.pipe(print), ()=>notes.createNote(), ()=>notes.renameNote(), ()=>notes.deleteNote()];',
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
  expect(result.failed).toContain("contracts");
  writeFileSync(join(project, "packages/core/src/notes.test.ts"), 'import { test } from "vitest";');
  expect(grade(run).failed).toContain("placement");
});

test("notes RPC distinguishes separate intents and their error contracts", ({ onTestFinished }) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-rpc-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const { run, project, write } = minimal(parent, "notes");
  write("../inputs.json", {
    scenario: "notes",
    session: "notes",
    model: "fixture",
    revision: "1".repeat(40),
    settings: "test",
  });
  mkdirSync(join(project, "packages/core/src"), { recursive: true });
  const rpc = join(project, "packages/core/src/rpc.ts");
  writeFileSync(
    rpc,
    'Rpc.make("List", {error: Storage}); Rpc.make("Change", {payload: Change, error: Failure})',
  );
  expect(grade(run).failed).toContain("rpcOperations");
  const separate = `
    type Change = { _tag: "create" } | { _tag: "rename" };
    const dispatch = (c: Change) => c._tag === "create" ? createNote() : renameNote();
    Rpc.make("ListNotes", {error: Storage});
    Rpc.make("createNote", {error: Schema.Union([Storage, InvalidTitle])});
    const rename = {error: RenameFailure};
    Rpc.make("Rename", {...rename});
    Rpc.make("Delete", {error: DeleteFailure});
  `;
  writeFileSync(rpc, separate.replace("DeleteFailure", "RenameFailure"));
  expect(grade(run).architecture).toMatchObject({ rpcOperations: true, rpcErrors: false });
  writeFileSync(rpc, separate);
  expect(grade(run).architecture).toMatchObject({ rpcOperations: true, rpcErrors: true });
  writeFileSync(rpc, separate.replace("error: DeleteFailure", "...options(DeleteFailure)"));
  expect(grade(run).failed).toContain("contracts");
  expect(grade(run).architecture).toMatchObject({ rpcOperations: true, rpcErrors: true });
});

test("only an independent eligible release audit can supersede tested versions", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-audit-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const { run, write, rootManifest, catalog, audit } = minimal(parent, "cli");
  const old = grade(run);
  write("package.json", { ...rootManifest, packageManager: "pnpm@13.0.0" });
  write("pnpm-workspace.yaml", {
    packages: ["apps/*"],
    allowBuilds: { lefthook: false },
    catalog: { ...catalog, oxfmt: "1.0.0" },
  });
  const selected = (version: string) => ({
    ...audit.oxfmt,
    version,
    stable: version,
    latest: version,
  });
  const newer = { ...audit, pnpm: selected("13.0.0"), oxfmt: selected("1.0.0") };
  write("audit.json", newer);
  expect(grade(run).failed).toEqual(expect.arrayContaining(["workspace", "dependencies"]));
  write("../audit.json", newer);
  const verified = grade(run);
  expect(verified.failed.filter((k) => ["audit", "workspace", "dependencies"].includes(k))).toEqual(
    [],
  );
  expect(verified.failed).toContain("releases");
  expect(() => compare([old, verified])).toThrow("Expected one cohort");
  for (const published of ["2026-02-30T00:00:00Z", "2026-12-13T00:00:00", "2026-12-13"]) {
    write("../audit.json", { ...newer, oxfmt: { ...newer.oxfmt, published } });
    expect(grade(run).failed, published).toContain("audit");
  }
  write("../audit.json", {
    ...newer,
    oxfmt: { ...newer.oxfmt, published: "2026-12-14T23:00:00Z" },
  });
  expect(grade(run).failed).toContain("audit");
  rmSync(join(run, "audit.json"));
  expect(grade(run).failed).toContain("audit");
});

const deps = (...names: Array<string>) =>
  Object.fromEntries(
    names.map((name) => [name, name.startsWith("@app/") ? "workspace:*" : "catalog:"]),
  );

test("shared notes require local test peers, root integration imports and isolated web tooling", ({
  onTestFinished,
}) => {
  const parent = mkdtempSync(join(tmpdir(), "stack-owners-"));
  onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
  const { run, write, project, rootManifest } = minimal(parent, "notes");
  write("../inputs.json", {
    scenario: "notes",
    session: "notes",
    model: "fixture",
    revision: "1".repeat(40),
    settings: "test",
  });
  const root = {
    ...rootManifest,
    scripts: {
      ...rootManifest.scripts,
      dev: "node scripts/dev.ts",
      notes: "node apps/cli/src/main.ts",
      server: "node apps/server/src/main.ts",
      build: "pnpm --filter @app/web build",
      workbench: "pnpm --filter @app/web dev --open /__workbench/",
    },
    devDependencies: {
      ...rootManifest.devDependencies,
      ...deps(
        "@effect/vitest",
        "@vitest/browser-playwright",
        "playwright",
        "@app/core",
        "effect",
        "vite",
        "yaml",
      ),
    },
  };
  write("package.json", root);
  const workspace = (path: string, dependencies: Array<string>, dev: Array<string> = []) => {
    mkdirSync(join(project, path), { recursive: true });
    write(path + "/package.json", {
      name: "@app/" + path.split("/")[1],
      scripts: path === "apps/web" ? { dev: "vite", build: "vite build" } : {},
      dependencies: deps("effect", ...dependencies),
      devDependencies: deps(...dev),
    });
  };
  for (const app of ["apps/server", "apps/cli"]) {
    workspace(app, ["@effect/platform-node", "@app/core", "@app/host"]);
  }
  workspace("packages/host", ["@app/core", "@app/db-sqlite"]);
  const effectTests = ["@effect/vitest", "vitest"];
  workspace("packages/db-sqlite", ["@app/core", "@effect/sql-sqlite-node"], effectTests);
  workspace("packages/core", [], effectTests);
  const web = ["vite", ...effectTests, "@effect/ui-devtools", "@effect/platform-node", "@app/host"];
  workspace("apps/web", ["@app/core"], web);
  expect(grade(run).failed).not.toContain("placement");
  expect(grade(run).failed).not.toContain("scripts");
  for (const dev of [
    web.filter((name) => name !== "@effect/vitest"),
    web.slice(0, -1),
    [...web, "@types/node"],
    [...web, "yaml"],
  ]) {
    workspace("apps/web", ["@app/core"], dev);
    expect(grade(run).failed).toContain("placement");
  }
  workspace("apps/web", ["@app/core"], web);
  write("package.json", {
    ...root,
    devDependencies: { ...root.devDependencies, "@app/core": undefined },
    scripts: { ...root.scripts, dev: undefined },
  });
  expect(grade(run).failed).toContain("placement");
  expect(grade(run).failed).toContain("scripts");
});

test.for(["peerDependencies", "optionalDependencies"])(
  "adding %s breaks agreement even when the pin already exists",
  (field, { onTestFinished }) => {
    const parent = mkdtempSync(join(tmpdir(), "stack-fields-"));
    onTestFinished(() => rmSync(parent, { recursive: true, force: true }));
    const a = minimal(parent, "a");
    const b = minimal(parent, "b");
    b.write("package.json", { ...b.rootManifest, [field]: { effect: "catalog:" } });
    const changed = grade(b.run);
    expect(changed.failed).toContain("placement");
    expect(compare([grade(a.run), changed])).toMatchObject({
      identicalArchitecture: 0,
      identicalPins: 1,
      identicalPlacement: 0,
    });
  },
);
