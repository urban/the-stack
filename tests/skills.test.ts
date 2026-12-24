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
import { Schema } from "effect";
import { expect, test } from "vitest";
import { parse } from "yaml";
import { files, pages, read } from "./site";

test("the published task links point to standalone skill entrypoints", () => {
  for (const name of ["stack-setup", "stack-adopt", "stack-update"]) {
    const href = `https://github.com/urban/the-stack/tree/main/skills/${name}`;
    expect(read("llms.txt")).toContain(href);
    expect(read("docs/skills.md")).toContain(href);
    const source = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    const metadata = source.split("---")[1];
    const frontmatter = Schema.Struct({
      name: Schema.Literal(name),
      description: Schema.Trim.check(Schema.isNonEmpty()),
    });
    Schema.decodeUnknownSync(frontmatter, { onExcessProperty: "error" })(parse(metadata));
    expect(parse(readFileSync(`skills/${name}/agents/openai.yaml`, "utf8"))).toMatchObject({
      policy: { allow_implicit_invocation: false },
    });
    expect(source).toContain("https://the-stack.urbanfaubion.com/llms.txt");
    const helper = "scripts/sync-effect.mjs";
    expect(source).toContain(`/${name}/${helper}`);
    expect(source.indexOf(`/${name}/${helper}`)).toBeGreaterThan(
      source.indexOf("explicit approval"),
    );
    expect(source).toContain("/.agents/context/repos/");
    expect(source).toContain(".agents/context/repos/effect/LLMS.md");
    expect(readFileSync(`skills/${name}/${helper}`, "utf8")).toBe(
      readFileSync(`skills/stack-setup/${helper}`, "utf8"),
    );
    expect(source).toContain("https://github.com/urban/the-stack-mono");
    expect(source).toContain(
      "https://the-stack.urbanfaubion.com/docs/references/technologies/changesets.md",
    );
    for (const [, href] of source.matchAll(
      /\]\((https:\/\/the-stack\.urbanfaubion\.com\/docs\/[^)]+)\)/g,
    )) {
      const { pathname, hash } = new URL(href);
      expect(pathname, name).toMatch(/\.md$/);
      expect(files, name).toContain(pathname.slice(1));
      if (!hash) {
        continue;
      }
      const page = pages.find(({ route }) => route === pathname.slice(0, -3));
      expect(page?.$(`article ${hash}`), href).toHaveLength(1);
    }
  }
});

test("every skill requires evidence for the affected capability", () => {
  for (const name of ["stack-setup", "stack-adopt", "stack-update"]) {
    const source = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    expect(source, name).toContain("effect.md#check-the-installed-version");
    expect(source, name).toMatch(
      /backend operations.*OTLP export.*success and expected failure.*Maple Local.*trace IDs.*span relationships/,
    );
    expect(source, name).toMatch(
      /Effect UI changes.*Effect UI DevTools.*Messages, Model changes, Command outcomes/,
    );
    expect(source, name).toContain("Missing evidence blocks completion");
    expect(source, name).toContain("static pages and pure libraries");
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
    expect(source).toContain("lost reply");
    expect(source).toContain("read-only");
    expect(source).toContain("approval");
    expect(source).toContain("offline");
    expect(source).toMatch(/what would change|justify a different design/);
    expect(source).not.toMatch(/NoteId|NoteRevision|NoteTitle|note_events|StackNotes/);
    for (const [topic, details] of [
      ["local-first-application", ["NoteId", "NoteRevision", "NoteTitle"]],
      ["agent-workflows", ["DurableDeferred", "expiry", "receipt"]],
      ["local-and-distributed", ["offline", "stable identity", "exclusive decisions"]],
      ["application-composition", ["typed", "services", "failure"]],
    ] as const) {
      const path = `docs/concepts/${topic}.md`;
      expect(source, name).toContain(`](https://the-stack.urbanfaubion.com/${path})`);
      for (const detail of details) {
        expect(read(path), topic).toContain(detail);
      }
    }
    const example = read("docs/concepts/local-first-application.md");
    expect(example).toContain("pnpm exec vitest run --project browser tests/notes.browser.test.ts");
    for (const [topic, anchor, command] of [
      ["effect-ui-integration", "compare-a-fixture-with-a-real-write", "pnpm workbench"],
      ["automated-checks", "inspect-checks-and-traces", "pnpm test:lint"],
      [
        "execution-policies",
        "compare-retry-policies",
        "pnpm exec vitest run --project node packages/core/src/http-policy.test.ts",
      ],
      [
        "agent-workflows",
        "check-an-approved-rename",
        "pnpm exec vitest run --project node tests/review.test.ts",
      ],
    ] as const) {
      const path = `docs/concepts/${topic}.md`;
      expect(source, name).toContain(`](https://the-stack.urbanfaubion.com/${path})`);
      const guide = read(path);
      expect(guide).toMatch(/^# /);
      expect(guide, path).toContain(`](/docs/concepts/local-first-application#${anchor})`);
      expect(guide, path).not.toContain(command);
      expect(example, path).toContain(command);
    }
  }
});

test("setup separates design advice from implementation planning and filesystem changes", () => {
  const skill = readFileSync("skills/stack-setup/SKILL.md", "utf8");
  const [advice, implementation] = skill.split("## Plan the implementation");
  const [plan, workspace] = implementation.split("## Create the workspace");

  expect(advice).toContain("trace to a requested outcome");
  expect(advice).toMatch(/shared writes.*partial failure.*competing edits.*retries.*lost reply/);
  expect(advice).toMatch(/design advice.*stop here/i);
  expect(advice).toMatch(/deciding fact.*tradeoff.*what would change/);
  expect(advice).toMatch(/each distinct risk.*concrete action.*observable result/);
  expect(advice).toContain(
    "](https://the-stack.urbanfaubion.com/docs/concepts/automated-checks.md)",
  );
  expect(advice).not.toMatch(/\b(?:one|a single|exactly 1) failure (?:test|check)\b/i);
  expect(advice).not.toMatch(/inspect\.mjs|pnpm |files, dependencies|assets\/defaults/);
  expect(plan).toMatch(/explicit implementation plan or build.*side effects/);
  expect(plan).toMatch(/stop here for a plan/i);
  expect(workspace).toMatch(/explicit approval.*before writing.*scripts\/inspect\.mjs/);
  expect(workspace).toContain("](assets/defaults/oxlint.ts.txt)");
  expect(workspace).toContain("`@effect/vitest` and `vitest` in `devDependencies`");
  expect(workspace).toContain("`it.effect` from `@effect/vitest`");
});

test("adoption and update reviews stop before plans and preserve approval boundaries", () => {
  const procedure = "docs/concepts/application-composition.md#change-stored-data-safely";
  expect(read("llms.txt")).toContain(`](/${procedure})`);
  for (const name of ["stack-adopt", "stack-update"]) {
    const skill = readFileSync(`skills/${name}/SKILL.md`, "utf8");
    expect(skill, name).toContain(`](https://the-stack.urbanfaubion.com/${procedure})`);
    const [review, execution] = skill.split("## Plan or apply");
    expect(review, name).toMatch(/brief.*local evidence/);
    expect(review, name).toMatch(/stop without a rollout plan/i);
    expect(execution, name).toMatch(/rollback.*stop .*plan/i);
    expect(execution, name).toMatch(/explicit approval.*edits, installs or checks that write/);
    expect(execution, name).toContain("Reuse approval within scope");
    expect(execution, name).toMatch(/disposable data.*stop dependent work/);
  }
});

test("adoption review checks data migration and existing callers", () => {
  const [review] = readFileSync("skills/stack-adopt/SKILL.md", "utf8").split("## Plan or apply");
  expect(review).toContain("#change-stored-data-safely");
  expect(review).toContain("separate migration approval");
  expect(review).toContain("pending requests and older clients");
});

test("update review separates package approval from other changes", () => {
  const [review, execution] = readFileSync("skills/stack-update/SKILL.md", "utf8").split(
    "## Plan or apply",
  );
  expect(review).toContain("even when IDs match");
  expect(review).toContain("declared, resolved, latest stable and proposed versions");
  expect(review).toContain("unverifiable groups pending");
  expect(execution).toContain(
    "Package approval excludes restructuring, data migration, releases and remote changes",
  );
  expect(execution).toContain("verify a frozen install");
  expect(execution).toMatch(/upgrade all dependencies.*root and every workspace/);
  expect(execution).toContain("even if every package is current");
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
  writeFileSync(join(target, ".gitignore"), "/.agents/context/repos/\n");
  const allowed = inspect();
  expect(allowed.stderr).toBe("");
  expect(allowed.status).toBe(0);
  expect(allowed.stdout.trim()).toBe(realpathSync(target));
  expect(readdirSync(target).sort()).toEqual([".gitignore", "AGENTS.md"]);

  symlinkSync(folder, join(target, ".agents"));
  const conflict = inspect();
  expect(conflict.status).toBe(1);
  expect(conflict.stderr).toContain(".agents");
  expect(readdirSync(target).sort()).toEqual([".agents", ".gitignore", "AGENTS.md"]);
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
  for (const file of files) {
    hash.update(readFileSync(join(root, file)));
  }
  expect(hash.digest("hex")).toBe(
    "041e641c8405cf299013165fc5e104b664e4f9d27743e96337287af831209f49",
  );
});
