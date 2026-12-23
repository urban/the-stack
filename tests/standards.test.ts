import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { Schema } from "effect";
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
