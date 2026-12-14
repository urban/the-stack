import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { parse } from "yaml";
import { z } from "zod";
import pins from "../skills/stack-setup/assets/baseline.json" with { type: "json" };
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
  }
});

test("a copied setup folder previews without writing and refuses existing content", ({
  onTestFinished,
}) => {
  const root = mkdtempSync(join(tmpdir(), "stack-preview-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, "stack-setup");
  cpSync("skills/stack-setup", folder, { recursive: true });
  const target = mkdtempSync(join(root, "project-"));
  const run = (...args: string[]) =>
    spawnSync(process.execPath, [join(folder, "scripts/setup.mjs"), "--name", "demo", ...args], {
      cwd: target,
      encoding: "utf8",
      env: { ...process.env, PATH: "" },
    });
  writeFileSync(join(target, "AGENTS.md"), "preserve");
  const plan = run("--host", "cli", "--sqlite");
  expect(plan.stderr).toBe("");
  expect(plan.status).toBe(0);
  expect(plan.stdout).toContain("@effect/sql-sqlite-node");
  expect(readdirSync(target)).toEqual(["AGENTS.md"]);
  symlinkSync(folder, join(target, ".agents"));
  const conflict = run("--host", "cli", "--apply");
  expect(conflict.status).toBe(1);
  expect(conflict.stderr).toContain(".agents");
  expect(readdirSync(target).sort()).toEqual([".agents", "AGENTS.md"]);
  expect(readFileSync(join(target, "AGENTS.md"), "utf8")).toBe("preserve");
});

test("setup defers hook installation and stops on a failed package install", ({
  onTestFinished,
}) => {
  const root = mkdtempSync(join(tmpdir(), "stack-interruption-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const target = mkdtempSync(join(root, "project-"));
  const version = pins.packageManager.slice("pnpm@".length);
  writeFileSync(
    join(root, "pnpm"),
    `#!/bin/sh
if [ "$1" = "--version" ]; then echo "${version}"; exit 0; fi
echo "$*" >> ../calls
exit 42
`,
    { mode: 0o755 },
  );
  const result = spawnSync(
    process.execPath,
    [
      join(process.cwd(), "skills/stack-setup/scripts/setup.mjs"),
      "--host",
      "web",
      "--name",
      "demo",
      "--apply",
    ],
    { cwd: target, encoding: "utf8", env: { ...process.env, PATH: root } },
  );
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("pnpm install");
  expect(readFileSync(join(root, "calls"), "utf8")).toBe("install\n");
  expect(parse(readFileSync(join(target, "pnpm-workspace.yaml"), "utf8"))).toMatchObject({
    allowBuilds: { lefthook: false },
  });
});
