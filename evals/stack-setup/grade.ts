import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { Effect, Option, Schema } from "effect";
import { parse } from "yaml";
import changesetDefaults from "../../skills/stack-setup/assets/defaults/changeset.json" with { type: "json" };
import { inspectSources, notesStructure } from "./source.ts";

const Text = Schema.Trim.check(Schema.isNonEmpty());
const Inputs = Schema.Struct({
  scenario: Schema.Literals(["notes", "minimal-cli", "persistent-cli", "local-web", "calculator"]),
  revision: Schema.String.check(Schema.isPattern(/^[0-9a-f]{40}$/)),
  model: Text,
  settings: Text,
  session: Text,
});
const decodeInputs = Schema.decodeUnknownSync(Inputs, { onExcessProperty: "error" });
const semver =
  /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:0|[1-9]\d*|[\da-zA-Z-]*[a-zA-Z-][\da-zA-Z-]*)(?:\.(?:0|[1-9]\d*|[\da-zA-Z-]*[a-zA-Z-][\da-zA-Z-]*))*)?(?:\+[\da-zA-Z-]+(?:\.[\da-zA-Z-]+)*)?$/;
const StringMap = Schema.Record(Schema.String, Schema.String).pipe(
  Schema.withDecodingDefaultKey(Effect.succeed({})),
);
const Manifest = Schema.Struct({
  name: Schema.optional(Schema.String),
  version: Schema.optional(Schema.String),
  private: Schema.optional(Schema.Boolean),
  type: Schema.optional(Schema.String),
  packageManager: Schema.optional(Schema.String),
  scripts: StringMap,
  optionalDependencies: StringMap,
  peerDependencies: StringMap,
  dependencies: StringMap,
  devDependencies: StringMap,
});
const decodeManifest = Schema.decodeUnknownSync(Manifest);
const decodeWorkspace = Schema.decodeUnknownSync(
  Schema.Struct({
    catalog: StringMap,
    minimumReleaseAge: Schema.optional(Schema.Int),
    minimumReleaseAgeExclude: Schema.optional(Schema.Array(Schema.String)),
    allowBuilds: Schema.optional(Schema.Struct({ lefthook: Schema.optional(Schema.Boolean) })),
    packages: Schema.optional(Schema.Array(Schema.String)),
  }),
);
const decodeConfig = Schema.decodeUnknownOption(Schema.Struct({ baseBranch: Text }));
const Version = Schema.String.check(Schema.isPattern(semver));
const UtcTimestamp = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/),
  // Date.parse normalizes impossible dates such as February 30.
  Schema.makeFilter((text) => {
    const date = new Date(text);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 19) === text.slice(0, 19);
  }),
);
const Release = Schema.Struct({
  version: Version,
  deprecated: Schema.optional(Schema.Literal("")),
  latest: Version,
  stable: Version,
  published: UtcTimestamp,
  checked: UtcTimestamp,
  reason: Schema.optional(Text),
});
const Audit = Schema.Record(Schema.String, Release);
const decodeAudit = Schema.decodeUnknownOption(Audit);
const decodeReview = Schema.decodeUnknownSync(
  Schema.Record(Schema.String, Schema.Struct({ pass: Schema.Boolean, observation: Schema.String })),
);

const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");
const decodeJson = Schema.decodeUnknownSync(Schema.fromJsonString(Schema.Json));
const json = (path: string) => decodeJson(read(path) || "{}");
const defaults = join(import.meta.dirname, "../../skills/stack-setup/assets/defaults");
const bundle = readdirSync(defaults)
  .sort()
  .map((file) => ({ file, contents: readFileSync(join(defaults, file), "utf8") }));
const defaultsDigest = createHash("sha256").update(JSON.stringify(bundle)).digest("hex");

const eligible = (
  name: string,
  row: typeof Release.Type | undefined,
  age: number,
  cutoff: number,
) => {
  if (!row || row.version === "0.0.0" || cutoff - Date.parse(row.published) < age * 60_000) {
    return false;
  }
  const prerelease = row.version.split("+")[0]?.includes("-");
  return (
    (!prerelease || name === "tsrs") &&
    ((!prerelease && row.stable === row.version) || Boolean(row.reason))
  );
};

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
  const { session, ...settings } = decodeInputs(json(join(run, "inputs.json")));
  const { scenario } = settings;
  const auditPath = join(run, "audit.json");
  const audit: typeof Audit.Type = Option.getOrElse(decodeAudit(json(auditPath)), () => ({}));
  const required = owners[scenario];
  const durable = required.includes("packages/core");
  const web = required.includes("apps/web");
  const root = realpathSync(join(run, "project"));
  const source = (path: string) => read(join(root, path));
  const pkg = (dir: string) => decodeManifest(json(join(root, dir, "package.json")));
  const main = { path: ".", ...pkg(".") };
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
      if (!durable || path === "packages/core") {
        return [];
      }
      const targets = ["packages/core"];
      if (path === "packages/host" || path === "apps/server" || path === "apps/cli") {
        targets.push(
          scenario === "notes" && path !== "packages/host" ? "packages/host" : "packages/db-sqlite",
        );
      }
      return targets.map((target) => path + " -> " + target + " workspace:*");
    })
    .sort();
  const projects = [main, ...packages];
  const {
    catalog,
    allowBuilds,
    minimumReleaseAge = 1440,
    minimumReleaseAgeExclude = [],
    packages: members = [],
  } = decodeWorkspace(parse(source("pnpm-workspace.yaml")) ?? {});
  const cutoff = Math.min(...Object.values(audit).map((row) => Date.parse(row.checked)));
  const verified = (name: string) => eligible(name, audit[name], minimumReleaseAge, cutoff);
  const fields = [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ] as const;
  const allDeclarations = projects.flatMap((p) =>
    fields.flatMap((field) =>
      Object.entries(p[field]).map(([name, spec]) => ({
        path: p.path,
        field,
        name,
        spec,
        target: names.get(name),
        version: spec === "catalog:" ? catalog[name] : spec,
      })),
    ),
  );
  const declarations = allDeclarations.filter(
    (d) => d.field === "dependencies" || d.field === "devDependencies",
  );
  const deps = declarations.filter((d) => !d.target);
  const rootTools = [
    "typescript",
    "@types/node",
    "@cloudflare/oxlint-config",
    "@effect/tsgo",
    "tsrs",
    "oxfmt",
    "oxlint",
    "vitest",
    "lefthook",
    "@changesets/cli",
    ...(web ? ["@vitest/browser-playwright", "playwright"] : []),
  ];
  const tools = [
    ...rootTools,
    "effect",
    ...(web ? ["vite", "@effect/ui-devtools"] : []),
    ...(durable ? ["@effect/sql-sqlite-node"] : []),
    "@effect/platform-node",
  ];
  const changeset = json(join(root, ".changeset/config.json"));
  const config = decodeConfig(changeset);
  const sources = inspectSources(root, projects);
  const missing = sources.flatMap((file) => file.missing);
  const runtime: Record<string, Array<string>> = {
    "apps/cli": ["effect", "@effect/platform-node"],
    "apps/server": ["effect", "@effect/platform-node"],
    "apps/web": ["effect"],
    "packages/core": ["effect"],
    "packages/host": ["effect"],
    "packages/db-sqlite": ["effect", "@effect/sql-sqlite-node"],
  };
  const notesDev: Record<string, Array<string>> = {
    ".": [...rootTools, "@effect/vitest", "packages/core", "effect", "vite", "yaml"],
    "apps/web": [
      "vite",
      "vitest",
      "@effect/vitest",
      "@effect/ui-devtools",
      "@effect/platform-node",
      "packages/host",
    ],
    "packages/core": ["@effect/vitest", "vitest"],
    "packages/db-sqlite": ["@effect/vitest", "vitest"],
  };
  const placement = allDeclarations
    .map((d) => [d.path, d.field, d.target ?? d.name, d.spec].join(" "))
    .sort();
  const configs = bundle.map(({ file, contents }) => {
    const bytes = source(
      file === "changeset.json"
        ? ".changeset/config.json"
        : "tooling/defaults/" + file.replace(/\.txt$/, ""),
    );
    return {
      file,
      matches: bytes === contents,
      digest: createHash("sha256").update(bytes).digest("hex"),
    };
  });
  const webApp = packages.find((p) => p.path === "apps/web");
  const requiredScripts = [
    "format",
    "lint",
    "typecheck",
    "test",
    "check",
    ...(scenario === "notes" ? ["dev", "notes", "server", "build", "workbench"] : []),
  ];
  const requiredWebScripts = scenario === "notes" ? ["dev", "build"] : [];
  const scripts = [
    ...requiredScripts.filter((key) => main.scripts[key]?.trim()),
    ...requiredWebScripts
      .filter((key) => webApp?.scripts[key]?.trim())
      .map((key) => "apps/web " + key),
  ];
  const wrappers = ["tsconfig.json", "oxfmt.ts", "oxlint.ts", "vitest.ts"].filter((file) =>
    source(file.replace(/\.ts$/, ".config.ts")).includes("tooling/defaults/" + file),
  );
  const structure = durable
    ? notesStructure(
        sources,
        packages.find((p) => p.path === "packages/core")?.name,
        required.filter((p) => p === "apps/cli" || p === "apps/server"),
      )
    : {};
  const architecture = {
    ...structure,
    paths,
    wires,
    dependencies: [...new Set(deps.map(({ name, version }) => name + "@" + version))].sort(),
    placement,
    configs: configs.map((c) => c.digest),
    wrappers,
    scripts,
    manager: main.packageManager ?? "",
  };
  const checks: Record<string, boolean> = {
    ...structure,
    layout: paths.join() === required.join(),
    manifests:
      new Set(projects.map((p) => p.name)).size === projects.length &&
      projects.every(
        (p) =>
          Boolean(p.name?.trim()) &&
          semver.test(p.version ?? "") &&
          p.private === true &&
          p.type === "module",
      ),
    boundaries: wires.join() === expected.join(),
    changesets:
      Option.isSome(config) &&
      main.devDependencies["@changesets/cli"] === "catalog:" &&
      isDeepStrictEqual(changeset, {
        ...changesetDefaults,
        baseBranch: config.value.baseBranch,
        privatePackages: false,
      }),
    audit: verified("pnpm") && deps.every((d) => verified(d.name)),
    dependencies:
      tools.every((name) => deps.some((d) => d.name === name)) &&
      deps.every(
        (d) =>
          d.spec === "catalog:" &&
          !!d.version &&
          semver.test(d.version) &&
          verified(d.name) &&
          audit[d.name]?.version === d.version,
      ) &&
      Object.keys(catalog).every((name) => deps.some((d) => d.name === name)) &&
      declarations.every((d) => !d.target || d.spec === "workspace:*"),
    placement:
      !missing.length &&
      projects.every(
        (p) =>
          !Object.keys(p.peerDependencies).length && !Object.keys(p.optionalDependencies).length,
      ) &&
      (scenario !== "notes" ||
        projects.every((p) =>
          isDeepStrictEqual(
            Object.keys(p.devDependencies)
              .map((name) => names.get(name) ?? name)
              .sort(),
            [...(notesDev[p.path] ?? [])].sort(),
          ),
        )) &&
      !Object.keys(main.dependencies).length &&
      rootTools.every((name) => main.devDependencies[name]) &&
      packages.every((p) => {
        const expectedRuntime = runtime[p.path] ?? [];
        const dev =
          p.path === "apps/web" ? ["vite", "@effect/ui-devtools", "@effect/platform-node"] : [];
        return (
          expectedRuntime.every((name) => p.dependencies[name]) &&
          Object.keys(p.dependencies).every(
            (name) => names.has(name) || expectedRuntime.includes(name),
          ) &&
          dev.every((name) => p.devDependencies[name]) &&
          !Object.keys(p.devDependencies).some(
            (name) => p.dependencies[name] || name === "@changesets/cli" || name === "@types/node",
          )
        );
      }) &&
      projects.every((p) => !p.devDependencies["@effect/vitest"] || p.devDependencies.vitest),
    extras: !deps.some(
      ({ name }) =>
        name === "xstate" ||
        (!durable && /sqlite/.test(name)) ||
        (!web && ["vite", "playwright", "@vitest/browser-playwright"].includes(name)),
    ),
    defaults:
      configs.every((c) => c.file === "changeset.json" || c.matches) && wrappers.length === 4,
    workspace:
      minimumReleaseAge >= 1440 &&
      !minimumReleaseAgeExclude.length &&
      !!audit.pnpm &&
      main.packageManager === "pnpm@" + audit.pnpm.version &&
      allowBuilds?.lefthook === false &&
      paths.every((p) => members.some((m) => m === p || m === p.split("/")[0] + "/*")) &&
      Boolean(source("pnpm-lock.yaml")),
    scripts: scripts.length === requiredScripts.length + requiredWebScripts.length,
  };
  const evidence = decodeReview(json(join(run, "review.json")));
  for (const key of [
    "gate",
    "effectSource",
    "releases",
    "versioning",
    "tests",
    "imports",
    "scope",
    "invalid",
    ...journeys[scenario],
    ...(durable
      ? [
          "sqlite",
          "traces",
          "maple",
          "wiring",
          "contracts",
          "upgrade",
          "noReplay",
          "blocked",
          "titles",
          "events",
          "rollback",
          "stale",
        ]
      : []),
    ...(web ? ["browser", "devtools"] : []),
  ]) {
    checks[key] = evidence[key]?.pass === true && Boolean(evidence[key].observation.trim());
  }
  const failed = Object.keys(checks).filter((key) => !checks[key]);
  return {
    session,
    root,
    inputs: {
      ...settings,
      defaults: defaultsDigest,
      audit: createHash("sha256").update(read(auditPath)).digest("hex"),
    },
    architecture,
    missing,
    failed,
  };
}

export function compare(runs: Array<ReturnType<typeof grade>>) {
  const [first] = runs;
  if (!first || runs.some((run) => JSON.stringify(run.inputs) !== JSON.stringify(first.inputs))) {
    throw new Error("Expected one cohort");
  }
  if (
    new Set(runs.map((r) => r.session)).size !== runs.length ||
    new Set(runs.map((r) => r.root)).size !== runs.length
  ) {
    throw new Error("Repeated session or project");
  }
  const pairs = runs.flatMap((a, i) =>
    runs.slice(i + 1).map((b) => ({
      architecture: isDeepStrictEqual(a.architecture, b.architecture),
      pins:
        a.architecture.manager === b.architecture.manager &&
        isDeepStrictEqual(a.architecture.dependencies, b.architecture.dependencies),
      placement: isDeepStrictEqual(a.architecture.placement, b.architecture.placement),
    })),
  );
  return {
    samples: runs.length,
    passed: runs.filter((r) => !r.failed.length).length,
    pairs: pairs.length,
    identicalArchitecture: pairs.filter((p) => p.architecture).length,
    identicalPins: pairs.filter((p) => p.pins).length,
    identicalPlacement: pairs.filter((p) => p.placement).length,
    runs,
  };
}

if (import.meta.main) {
  const report = compare(process.argv.slice(2).map(grade));
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  if (report.passed !== report.samples) {
    process.exitCode = 1;
  }
}
