import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { parse } from "yaml";
import { z } from "zod";
import { read } from "./site";

test("the published task links point to standalone skill entrypoints", () => {
  for (const name of ["stack-setup", "stack-adopt", "stack-update"]) {
    const href = `https://github.com/urban/the-stack/tree/main/skills/${name}`;
    expect(read("llms.txt")).toContain(href);
    expect(read("docs/skills.md")).toContain(href);
    const source = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    const metadata = source.split("---")[1];
    const frontmatter = z.strictObject({
      name: z.literal(name),
      description: z.string().trim().min(1),
    });
    frontmatter.parse(parse(metadata));
    expect(parse(readFileSync(`skills/${name}/agents/openai.yaml`, "utf8"))).toMatchObject({
      policy: { allow_implicit_invocation: false },
    });
    expect(source).toContain("https://the-stack.urbanfaubion.com/llms.txt");
    expect(source).toContain("https://github.com/urban/the-stack-mono");
  }
});

test("each standalone skill carries the specification review into its own task", () => {
  for (const [name, focus] of [
    ["stack-setup", "Propose the specification"],
    ["stack-adopt", "Compare the specification before and after"],
    ["stack-update", "Audit the specification"],
  ] as const) {
    const source = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    expect(source).toContain("Separate specifications from implementations");
    expect(source).toContain(focus);
    for (const term of ["NoteId", "NoteRevision", "NoteTitle", "lost reply", "DurableDeferred"]) {
      expect(source, name).toContain(term);
    }
    for (const [topic, command] of [
      ["effect-ui-integration", "pnpm workbench"],
      [
        "local-first-application",
        "pnpm exec vitest run --project browser tests/notes.browser.test.ts",
      ],
      ["automated-checks", "pnpm test:lint"],
      [
        "execution-policies",
        "pnpm exec vitest run --project node packages/core/src/http-policy.test.ts",
      ],
      ["agent-workflows", "pnpm exec vitest run --project node tests/review.test.ts"],
    ] as const) {
      const path = `docs/concepts/${topic}.md`;
      expect(source, name).toContain(`](https://the-stack.urbanfaubion.com/${path})`);
      const guide = read(path);
      expect(guide).toMatch(/^# /);
      expect(guide, path).toContain(command);
    }
  }
});

test("a standalone destination check preserves agent files and rejects links and partial setups", ({
  onTestFinished,
}) => {
  const root = mkdtempSync(join(tmpdir(), "stack-inspect-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, "stack-setup");
  cpSync("skills/stack-setup", folder, { recursive: true });
  const target = mkdtempSync(join(root, "project-"));
  const inspect = () =>
    spawnSync(process.execPath, [join(folder, "scripts/inspect.mjs")], {
      cwd: target,
      encoding: "utf8",
      env: { ...process.env, PATH: "" },
    });

  writeFileSync(join(target, "AGENTS.md"), "preserve");
  const allowed = inspect();
  expect(allowed.stderr).toBe("");
  expect(allowed.status).toBe(0);
  expect(allowed.stdout.trim()).toBe(realpathSync(target));
  expect(readdirSync(target)).toEqual(["AGENTS.md"]);

  symlinkSync(folder, join(target, ".agents"));
  const conflict = inspect();
  expect(conflict.status).toBe(1);
  expect(conflict.stderr).toContain(".agents");
  expect(readdirSync(target).sort()).toEqual([".agents", "AGENTS.md"]);
  expect(readFileSync(join(target, "AGENTS.md"), "utf8")).toBe("preserve");

  rmSync(join(target, ".agents"));
  writeFileSync(join(root, "pnpm-workspace.yaml"), "packages: []");
  const nested = inspect();
  expect(nested.status).toBe(1);
  expect(nested.stderr).toContain("pnpm-workspace.yaml");

  rmSync(join(root, "pnpm-workspace.yaml"));
  writeFileSync(join(target, "package.json"), "{}");
  const partial = inspect();
  expect(partial.status).toBe(1);
  expect(partial.stderr).toContain("package.json");
  expect(readFileSync(join(target, "package.json"), "utf8")).toBe("{}");
});

test("the standalone setup snapshot matches the licensed Mono export", () => {
  const root = "skills/stack-setup/assets/defaults";
  const files = [
    "LICENSE",
    "changeset.json",
    "oxfmt.ts.txt",
    "oxlint.ts.txt",
    "tsconfig.json",
    "versions.json",
    "vitest.ts.txt",
  ];
  expect(readdirSync(root).sort()).toEqual(files);
  const hash = createHash("sha256");
  for (const file of files) hash.update(readFileSync(join(root, file)));
  expect(hash.digest("hex")).toBe(
    "c8701d1878150de372bcb3a86a92a1a1bdb1aabf91d2aa34deaf8c4863bf1aa9",
  );
});
