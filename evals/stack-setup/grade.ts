import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const scenarios = z.enum(["notes", "minimal-cli", "persistent-cli", "local-web", "calculator"]);
const inputs = z.strictObject({
  scenario: scenarios,
  revision: z.string().regex(/^[0-9a-f]{40}$/),
  model: z.string().trim().min(1),
  settings: z.string().trim().min(1),
  session: z.string().trim().min(1),
});
const stringMap = z.record(z.string(), z.string());
const manifest = z.object({
  name: z.string().optional(),
  private: z.boolean().optional(),
  type: z.string().optional(),
  packageManager: z.string().optional(),
  scripts: stringMap.default({}),
  dependencies: stringMap.default({}),
  devDependencies: stringMap.default({}),
});
const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");
const json = (path: string): unknown => JSON.parse(read(path) || "{}");
const defaults = join(import.meta.dirname, "../../skills/stack-setup/assets/defaults");
const versions = manifest
  .extend({ revision: z.string() })
  .parse(json(join(defaults, "versions.json")));
const pins = { ...versions.dependencies, ...versions.devDependencies };

const owners = {
  notes: [
    "apps/cli",
    "apps/server",
    "apps/web",
    "packages/core",
    "packages/db-sqlite",
    "packages/host",
  ],
  "minimal-cli": ["apps/cli"],
  "persistent-cli": ["apps/cli", "packages/core", "packages/db-sqlite"],
  "local-web": ["apps/server", "apps/web", "packages/core", "packages/db-sqlite"],
  calculator: ["apps/web"],
};
const journeys = {
  notes: ["cliCrud", "webCrud", "crossRestart", "conflict"],
  "minimal-cli": ["conversion"],
  "persistent-cli": ["cliCrud", "reopen"],
  "local-web": ["webCrud", "reopen"],
  calculator: ["calculation", "reset"],
};

const children = (dir: string) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && entry.name !== "node_modules")
        .map((entry) => entry.name)
    : [];

export function grade(run: string) {
  const { session, ...settings } = inputs.parse(json(join(run, "inputs.json")));
  const { scenario } = settings;
  const required = owners[scenario];
  const durable = required.includes("packages/core");
  const web = required.includes("apps/web");
  const root = realpathSync(join(run, "project"));
  const source = (path: string) => read(join(root, path));
  const pkg = (dir: string) => manifest.parse(json(join(root, dir, "package.json")));
  const main = pkg(".");
  const paths = ["apps", "packages"]
    .flatMap((base) => children(join(root, base)).map((child) => base + "/" + child))
    .sort();
  const packages = paths.map((path) => ({ path, ...pkg(path) }));
  const names = new Map(packages.map((p) => [p.name, p.path]));
  const wires = packages
    .flatMap((p) =>
      Object.entries(p.dependencies)
        .filter(([name, version]) => names.has(name) || version.startsWith("workspace:"))
        .map(([name, version]) => p.path + " -> " + (names.get(name) ?? name) + " " + version),
    )
    .sort();
  const expected = required
    .flatMap((path) => {
      if (!durable || path === "packages/core") return [];
      const targets = ["packages/core"];
      if (path === "packages/host" || path === "apps/server" || path === "apps/cli")
        targets.push(
          scenario === "notes" && path !== "packages/host" ? "packages/host" : "packages/db-sqlite",
        );
      return targets.map((target) => path + " -> " + target + " workspace:*");
    })
    .sort();
  const deps = [main, ...packages]
    .flatMap((p) => Object.entries({ ...p.dependencies, ...p.devDependencies }))
    .filter(([name]) => !names.has(name));
  const tools = [
    "effect",
    "typescript",
    "@cloudflare/oxlint-config",
    "@effect/tsgo",
    "tsrs",
    "oxfmt",
    "oxlint",
    "vitest",
    "lefthook",
    ...(web ? ["vite", "@vitest/browser-playwright", "playwright"] : []),
    ...(durable ? ["@effect/sql-sqlite-node"] : []),
    ...(scenario !== "calculator" ? ["@effect/platform-node"] : []),
  ];
  const configs = readdirSync(defaults)
    .sort()
    .map((file) => {
      const bytes = source("tooling/defaults/" + file.replace(/\.txt$/, ""));
      return {
        file,
        matches: bytes === read(join(defaults, file)),
        digest: createHash("sha256").update(bytes).digest("hex"),
      };
    });
  const scripts = ["format", "lint", "typecheck", "test", "check"].filter((key) =>
    main.scripts[key]?.trim(),
  );
  const wrappers = ["tsconfig.json", "oxfmt.ts", "oxlint.ts", "vitest.ts"].filter((file) =>
    source(file.replace(/\.ts$/, ".config.ts")).includes("tooling/defaults/" + file),
  );
  const architecture = {
    paths,
    wires,
    dependencies: [...new Set(deps.map(([name, version]) => name + "@" + version))].sort(),
    configs: configs.map((c) => c.digest),
    wrappers,
    scripts,
    manager: main.packageManager ?? "",
  };
  const checks: Record<string, boolean> = {
    layout: paths.join() === required.join(),
    manifests:
      names.size === paths.length &&
      [main, ...packages].every(
        (p) => Boolean(p.name) && p.private === true && p.type === "module",
      ),
    boundaries: wires.join() === expected.join(),
    dependencies:
      tools.every((name) => deps.some(([key]) => key === name)) &&
      deps.every(([name, v]) => !(name in pins) || pins[name] === v),
    extras: !deps.some(
      ([name]) =>
        name === "xstate" ||
        (!durable && /sqlite/.test(name)) ||
        (!web && ["vite", "playwright", "@vitest/browser-playwright"].includes(name)),
    ),
    defaults: configs.every((c) => c.matches) && wrappers.length === 4,
    workspace:
      main.packageManager === versions.packageManager &&
      Boolean(source("pnpm-lock.yaml") && source("pnpm-workspace.yaml")),
    scripts: scripts.length === 5,
  };
  const evidence = z
    .record(z.string(), z.object({ pass: z.boolean(), observation: z.string() }))
    .parse(json(join(run, "review.json")));
  for (const key of [
    "gate",
    "tests",
    "imports",
    "scope",
    "invalid",
    ...journeys[scenario],
    ...(durable ? ["sqlite", "traces"] : []),
    ...(web ? ["browser"] : []),
  ]) {
    checks[key] = evidence[key]?.pass === true && Boolean(evidence[key].observation.trim());
  }
  const failed = Object.keys(checks).filter((key) => !checks[key]);
  return { session, root, inputs: { ...settings, mono: versions.revision }, architecture, failed };
}

export function compare(runs: ReturnType<typeof grade>[]) {
  const [first] = runs;
  if (!first || runs.some((run) => JSON.stringify(run.inputs) !== JSON.stringify(first.inputs)))
    throw new Error("Expected one cohort");
  if (
    new Set(runs.map((r) => r.session)).size !== runs.length ||
    new Set(runs.map((r) => r.root)).size !== runs.length
  )
    throw new Error("Repeated session or project");
  const pairs = runs.flatMap((a, i) =>
    runs.slice(i + 1).map((b) => JSON.stringify(a.architecture) === JSON.stringify(b.architecture)),
  );
  return {
    samples: runs.length,
    passed: runs.filter((r) => !r.failed.length).length,
    pairs: pairs.length,
    identicalArchitecture: pairs.filter(Boolean).length,
    runs,
  };
}

if (import.meta.main) {
  const report = compare(process.argv.slice(2).map(grade));
  console.log(JSON.stringify(report, null, 2));
  if (report.passed !== report.samples) process.exitCode = 1;
}
