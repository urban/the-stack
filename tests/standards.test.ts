import { it } from "@effect/vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { Schema } from "effect";
import { build } from "vite";
import { expect, expectTypeOf, test } from "vitest";
import { standardsHistory, standardsMarkdown } from "../src/data/standards";
import { read } from "./site";

test("a previously installed skill can follow its original guide URL to the current revision", () => {
  const guide = new URL("https://the-stack.urbanfaubion.com/llms.txt");
  const overview = read(guide.pathname.slice(1));
  const link = /\[Stack changelog\]\(([^)]+)\)/.exec(overview)?.[1];
  expect(link).toBe("/docs/references/changelog.md");
  const path = new URL(link ?? "", guide).pathname.slice(1);
  const markdown = read(path);
  const id = /^## ([0-9a-f]{16})$/m.exec(markdown)?.[1];
  expect(id).toBeDefined();
  expect(overview).toContain(`Current standards ID ${id}.`);
  expect(read(path.replace(/\.md$/, ".html"))).toContain(`id="${id}"`);
  for (const skill of ["stack-adopt", "stack-update"]) {
    expect(readFileSync(`skills/${skill}/SKILL.md`, "utf8")).toContain(new URL(path, guide).href);
  }
});

test("revisions preserve additions, changes, removals and a return to an earlier rule", () => {
  const original = { "/docs/old": "first", "/llms.txt": "original" };
  const first = standardsHistory([], original);
  const second = standardsHistory(first, { "/docs/new": "second", "/llms.txt": "revised" });
  const markdown = standardsMarkdown(
    second,
    new Map([
      ["/docs/new", "New"],
      ["/llms.txt", "Guide"],
    ]),
  );
  expect(markdown).toContain("Added [New](/docs/new)");
  expect(markdown).toContain("Changed [Guide](/llms.txt)");
  expect(markdown).toContain("Removed `/docs/old`");
  expect(markdown).not.toContain("](/docs/old)");
  const reverted = standardsHistory(second, original);
  expect(new Set(reverted.map(({ id }) => id)).size).toBe(3);
  expect(standardsHistory(reverted, original)).toEqual(reverted);
  expect(() => standardsHistory(reverted.slice(1), original)).toThrow("Broken standards history");
});

test("stored revision IDs and content digests are distinct and survive a JSON round trip", () => {
  const sources = { "/docs/intro": "first\r\nline" };
  const history = standardsHistory([], sources);
  const [revision] = history;
  const digest = revision.changes["/docs/intro"];
  expectTypeOf(revision.id).not.toExtend<typeof digest>();
  expectTypeOf<Exclude<typeof digest, "removed">>().not.toExtend<typeof revision.id>();
  const serialized = JSON.stringify(history);
  const stored: unknown = JSON.parse(serialized);
  expect(standardsHistory(stored, { "/docs/intro": "first\nline" })).toEqual(history);
  for (const invalid of [
    { ...revision, extra: true },
    { ...revision, id: digest },
    { ...revision, changes: { "/docs/intro": revision.id } },
    { ...revision, changes: { ...revision.changes, "/outside": "removed" } },
  ]) {
    expect(() => standardsHistory([invalid], sources)).toThrow(Schema.SchemaError);
  }
  expect(() => standardsHistory(history, { "/outside": "invalid" })).toThrow(Schema.SchemaError);
});

test("the sync command records staged technology metadata while preserving local drafts", ({
  onTestFinished,
}) => {
  const cwd = mkdtempSync(join(tmpdir(), "standards-"));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (command: string, ...args: Array<string>) =>
    execFileSync(command, args, {
      cwd,
      encoding: "utf8",
      env: { PATH: process.env.PATH, HOME: cwd },
    });
  const sync = () => run(process.execPath, resolve("src/record-standards.ts"));
  run("git", "init", "-q");
  mkdirSync(join(cwd, "src/content/technologies"), { recursive: true });
  mkdirSync(join(cwd, "src/pages"));
  writeFileSync(join(cwd, "standards.json"), "[]\n");
  writeFileSync(join(cwd, "src/pages/llms.txt.ts"), "guide");
  const file = join(cwd, "src/content/technologies/db.md");
  writeFileSync(file, "role: before");
  run("git", "add", ".");
  run(
    "git",
    "-c",
    "user.name=Test",
    "-c",
    "user.email=test@example.com",
    "commit",
    "-qm",
    "Fixture",
  );
  sync();
  writeFileSync(file, "role: after");
  run("git", "add", file);
  writeFileSync(file, "role: draft");
  sync();
  const saved: unknown = JSON.parse(run("git", "show", ":standards.json"));
  const checked = standardsHistory(saved, {
    "/llms.txt": "guide",
    "/docs/references/technologies/db": "role: after",
  });
  expect(checked).toHaveLength(2);
  expect(saved).toEqual(checked);
  expect(readFileSync(file, "utf8")).toBe("role: draft");
});

test("reject unpaired surrogates before UTF-8 encoding replaces them", () => {
  expect(() => standardsHistory([], { "/docs/article": String.fromCharCode(0xd8_00) })).toThrow(
    "Invalid Unicode",
  );
});

it.prop(
  "published revisions round-trip and rechecking identical content is a no-op",
  [Schema.String, Schema.String],
  ([first, second]) => {
    for (const text of [first, second]) {
      if (!text.isWellFormed()) {
        expect(() => standardsHistory([], { "/docs/article": text })).toThrow("Invalid Unicode");
        return;
      }
    }
    const original = standardsHistory([], { "/docs/article": first });
    const sources = { "/docs/article": second };
    const next = standardsHistory(original, sources);
    const wire = JSON.stringify(next);
    const json: unknown = JSON.parse(wire);
    expect(standardsHistory(json, sources)).toEqual(next);
    expect(next[0]).toEqual(original[0]);
    expect(next).toHaveLength(
      first.replaceAll("\r\n", "\n") === second.replaceAll("\r\n", "\n") ? 1 : 2,
    );
  },
);

test("CI compares the committed history with the exact base and never repairs the proposal", ({
  onTestFinished,
}) => {
  const cwd = mkdtempSync(join(tmpdir(), "standards-base-"));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
  const options = { cwd, env: { PATH: process.env.PATH, HOME: cwd }, encoding: "utf8" } as const;
  const git = (...args: Array<string>) => execFileSync("git", args, options);
  const commit = (history: unknown) => {
    writeFileSync(join(cwd, "standards.json"), JSON.stringify(history));
    git("add", "standards.json");
    git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-qm", "Fixture");
  };
  const check = (sha: string) =>
    spawnSync(process.execPath, [resolve("src/record-standards.ts"), "--check-base", sha], options);
  git("init", "-q");
  const original = standardsHistory([], { "/docs/page": "before" });
  const current = { "/docs/page": "after" };
  commit(original);
  const base = git("rev-parse", "HEAD").trim();
  commit(standardsHistory(original, current));
  expect(check(base).status).toBe(0);
  commit(standardsHistory([], current));
  const rejected = check(base);
  expect(rejected.status).toBe(1);
  expect(rejected.stderr).toContain("Preserve the existing standards.json history");
  expect(check("").status).toBe(1);
  expect(check("0".repeat(40)).status).toBe(1);
  expect(git("status", "--porcelain")).toBe("");
}, 15_000);

test("invalid UTF-8 in the index fails before changing history even with a valid local draft", ({
  onTestFinished,
}) => {
  const cwd = mkdtempSync(join(tmpdir(), "standards-encoding-"));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
  const options = { cwd, env: { PATH: process.env.PATH, HOME: cwd }, encoding: "utf8" } as const;
  const git = (...args: Array<string>) => execFileSync("git", args, options);
  git("init", "-q");
  const file = "src/content/docs/intro.md";
  mkdirSync(join(cwd, "src/content/docs"), { recursive: true });
  mkdirSync(join(cwd, "src/pages"));
  writeFileSync(join(cwd, "standards.json"), "[]\n");
  writeFileSync(join(cwd, "src/pages/llms.txt.ts"), "guide");
  writeFileSync(join(cwd, file), "Intro");
  git("add", ".");
  git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-qm", "Fixture");
  writeFileSync(join(cwd, file), Buffer.from([0x23, 0x20, 0xff]));
  git("add", file);
  writeFileSync(join(cwd, file), "A valid draft");
  const result = spawnSync(process.execPath, [resolve("src/record-standards.ts")], options);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(`Invalid UTF-8 in git show :${file}`);
  expect(git("show", ":standards.json")).toBe("[]\n");
  expect(readFileSync(join(cwd, "standards.json"), "utf8")).toBe("[]\n");
  expect(readFileSync(join(cwd, file), "utf8")).toBe("A valid draft");
});

test.for([
  "src/content/docs/intro.md",
  "src/content/technologies/tool.md",
  "src/pages/llms.txt.ts",
  "standards.json",
])("Vite rejects malformed bytes in %s before rendering", async (path, { onTestFinished }) => {
  const root = mkdtempSync(join(tmpdir(), "standards-render-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "src"), { recursive: true });
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), Buffer.from([0x22, 0xfe, 0x22]));
  writeFileSync(
    join(root, "src/site.ts"),
    path === "standards.json"
      ? 'export {default} from "../standards.json"'
      : 'export default import.meta.glob(["/src/content/**/*.md","/src/pages/llms.txt.ts"], {eager: true, query: "?raw", import: "default"})',
  );
  await expect(
    build({
      root,
      configFile: resolve("vite.config.ts"),
      build: { write: false },
      logLevel: "error",
    }),
  ).rejects.toThrow(`Invalid UTF-8 in ${path}`);
});
