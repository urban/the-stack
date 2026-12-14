// @ts-check
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import pins from "../assets/baseline.json" with { type: "json" };

/** @param {string} name */
const asset = (name) => readFileSync(new URL(`../assets/${name}.txt`, import.meta.url), "utf8");
/** @param {unknown} data */
const json = (data) => JSON.stringify(data, null, 2) + "\n";

function inspectDestination() {
  for (const entry of readdirSync(".", { withFileTypes: true })) {
    if (entry.isFile() && entry.name === "AGENTS.md") continue;
    if (entry.isDirectory() && [".git", ".agents", ".dotai"].includes(entry.name)) continue;
    throw new Error(`Cannot create a new workspace here. Existing entry: ${entry.name}`);
  }
  for (let dir = dirname(process.cwd()); ; dir = dirname(dir)) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) {
      throw new Error("Choose a directory outside the existing pnpm workspace.");
    }
    if (dirname(dir) === dir) break;
  }
}

/**
 * @param {string} name
 * @param {string} host
 * @param {boolean} sqlite
 */
function workspace(name, host, sqlite) {
  const web = host === "web";
  const app = `apps/${host}`;
  const base = { private: true, type: "module", version: "0.1.0" };
  /** @type {Record<string, string>} */
  const dependencies = { effect: pins.effect };
  /** @type {Record<string, string>} */
  const scripts = {
    dev: web ? "vite apps/web --host 127.0.0.1" : "node apps/cli/src/main.ts",
    format: "oxfmt --write .",
    lint: `TSRS_FAST=1 effect-tsgo --tsrs-lint=${pins.devDependencies.tsrs} oxlint --type-aware --fix . && pnpm format`,
    typecheck: "tsrs --noEmit --fast -p tsconfig.json",
    test: "vitest run",
    check:
      "pnpm format && pnpm lint && pnpm typecheck && pnpm test" + (web ? " && pnpm build" : ""),
  };
  if (web) scripts.build = "vite build apps/web";
  else dependencies["@effect/platform-node"] = pins.effect;
  if (sqlite) dependencies["@effect/sql-sqlite-node"] = pins.effect;
  const manifest = {
    ...base,
    name,
    packageManager: pins.packageManager,
    engines: pins.engines,
    scripts,
    devDependencies: { ...pins.devDependencies, ...(web ? { vite: pins.vite } : {}) },
  };
  const product = { ...base, name: `@${name}/${host}`, dependencies };
  /** @type {Record<string, string>} */
  const files = {
    "package.json": json(manifest),
    "pnpm-workspace.yaml":
      "packages:\n  - apps/*\n  - packages/*\nallowBuilds:\n  lefthook: false\n",
    ".node-version": pins.engines.node.slice(2) + "\n",
    ".gitignore": "node_modules/\ndist/\ncoverage/\n.data/\n.env\n",
    "lefthook.yml":
      "pre-commit:\n  commands:\n    check:\n      run: pnpm check\n      stage_fixed: true\n",
    "tsconfig.json": json({
      compilerOptions: {
        target: "ESNext",
        module: "Preserve",
        moduleResolution: "Bundler",
        strict: true,
        noEmit: true,
        allowImportingTsExtensions: true,
        skipLibCheck: true,
        types: ["node"],
        lib: web ? ["ESNext", "DOM", "DOM.Iterable"] : ["ESNext"],
      },
      include: [
        "apps/**/*.ts",
        "packages/**/*.ts",
        "tests/**/*.ts",
        "scripts/**/*.ts",
        "*.config.ts",
      ],
      exclude: ["**/node_modules", "**/dist"],
    }),
    "vitest.config.ts": asset("vitest.config.ts"),
    "oxlint.config.ts": asset("oxlint.config.ts"),
    "oxfmt.config.ts": asset("oxfmt.config.ts"),
    [`${app}/package.json`]: json(product),
    [`${app}/src/main.ts`]: asset(web ? "web.ts" : "cli.ts"),
    [`${app}/src/status.ts`]: sqlite
      ? asset("sqlite.ts")
      : 'import { Effect } from "effect";\nexport const status = Effect.succeed("Ready");\n',
    [`${app}/src/status.test.ts`]: asset("status.test.ts"),
    "README.md": `# ${name}\n\nUse Node ${pins.engines.node.slice(2)} and ${pins.packageManager}. Run \`pnpm install --frozen-lockfile\` and \`pnpm dev\`.\n\nRun \`pnpm check\` before handoff and in CI. It formats and fixes files, checks types, runs tests and ${web ? "builds the web app" : "checks the CLI status operation"}. Only at the root of your own Git repository, review existing hooks and any custom hooks path before installing the pre-commit check with \`pnpm exec lefthook install\` in this repository.\n\nThe Effect lint backend and standalone checker use the same TSRS prerelease (${pins.devDependencies.tsrs}). Recheck compatibility before upgrading.\n`,
  };
  if (web)
    files["apps/web/index.html"] =
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title></head><body><div id="app"></div><script type="module" src="/src/main.ts"></script></body></html>`;
  return { files, manifest, product };
}

function setup() {
  const {
    values: { name, host, sqlite, apply },
  } = parseArgs({
    options: {
      name: { type: "string" },
      host: { type: "string" },
      sqlite: { type: "boolean" },
      apply: { type: "boolean" },
    },
  });
  if (
    !name ||
    !/^[a-z][a-z0-9-]{0,63}$/.test(name) ||
    (host !== "cli" && host !== "web") ||
    (sqlite && host !== "cli")
  ) {
    throw new Error("Use --name <lowercase-slug> --host cli|web [--sqlite (CLI only)] [--apply]");
  }
  inspectDestination();
  const { files, manifest, product } = workspace(name, host, sqlite ?? false);
  console.log(
    json({
      target: process.cwd(),
      host,
      sqlite: !!sqlite,
      root: manifest,
      app: product,
      files: Object.keys(files),
    }),
  );
  if (!apply) return;
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 26 || (major === 26 && minor < 13)) throw new Error("Use Node 26.13.0 or later.");
  execFileSync("pnpm", ["--version"], { stdio: "ignore" });
  inspectDestination();
  console.log(
    "Writing the baseline. On failure, inspect generated files and resume the failed command. Do not overwrite the directory.",
  );
  for (const [path, contents] of Object.entries(files)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents, { flag: "wx" });
  }
  const pnpm = execFileSync("pnpm", ["--version"], { encoding: "utf8" }).trim();
  if (`pnpm@${pnpm}` !== pins.packageManager) throw new Error(`Use ${pins.packageManager}.`);
  for (const args of [
    ["install"],
    ["install", "--frozen-lockfile"],
    ["check"],
    ...(host === "cli" ? [["dev"]] : []),
  ]) {
    execFileSync("pnpm", args, { stdio: "inherit" });
  }
  console.log("Baseline verified. Run pnpm dev. Review the README for Git hook setup.");
}

try {
  setup();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
