import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "vitest";

const repos = ".agents/context/repos";
const url = "https://github.com/Effect-TS/effect.git";

test.for(["stack-setup", "stack-adopt", "stack-update"])(
  "%s can clone and refresh the ignored Effect reference on its own",
  (skill, { onTestFinished }) => {
    const root = mkdtempSync(join(tmpdir(), "stack-context-"));
    onTestFinished(() => rmSync(root, { recursive: true, force: true }));
    const project = join(root, "project");
    const upstream = join(root, "upstream");
    const checkout = join(project, repos, "effect");
    const helper = join(root, "sync-effect.mjs");
    copyFileSync(`skills/${skill}/scripts/sync-effect.mjs`, helper);
    // Exercise real shallow Git transfers without allowing network access.
    const env = {
      PATH: process.env.PATH,
      HOME: root,
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_ALLOW_PROTOCOL: "file",
    };
    const git = (cwd: string, ...args: Array<string>) =>
      execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim();
    const sync = () =>
      spawnSync(process.execPath, [helper], { cwd: project, env, encoding: "utf8" });
    git(root, "init", "-q", "-b", "main", upstream);
    git(root, "init", "-q", project);
    git(root, "config", "--global", `url.${pathToFileURL(upstream).href}.insteadOf`, url);
    git(upstream, "config", "user.name", "Test");
    git(upstream, "config", "user.email", "test@example.com");
    const publish = (text: string) => {
      writeFileSync(join(upstream, "LLMS.md"), text);
      git(upstream, "add", "LLMS.md");
      git(upstream, "commit", "-qm", text);
      return git(upstream, "rev-parse", "HEAD");
    };
    publish("history");
    const first = publish("first");
    git(upstream, "tag", "release");
    git(upstream, "branch", "other");

    expect(sync().status).toBe(1);
    if (skill === "stack-setup") {
      mkdirSync(checkout, { recursive: true });
    }
    copyFileSync(".gitignore", join(project, ".gitignore"));
    git(project, "add", ".gitignore");
    const clone = sync();
    expect(clone.status, clone.stderr).toBe(0);
    expect(clone.stdout).toContain(first);
    expect(git(checkout, "rev-list", "--count", "HEAD")).toBe("1");
    expect(git(checkout, "tag")).toBe("");
    expect(git(checkout, "branch", "-r", "--list", "origin/other")).toBe("");
    expect(git(project, "check-ignore", `${repos}/another/file`)).toBe(`${repos}/another/file`);
    expect(git(project, "ls-files", "--others", "--exclude-standard")).toBe("");

    publish("intermediate");
    const latest = publish("latest");
    const refresh = sync();
    expect(refresh.status, refresh.stderr).toBe(0);
    expect(git(checkout, "rev-parse", "HEAD")).toBe(latest);
    expect(git(checkout, "rev-list", "--count", "HEAD")).toBe("1");
    const guide = join(checkout, "LLMS.md");
    expect(readFileSync(guide, "utf8")).toBe("latest");

    const repeat = sync();
    expect(repeat.status, repeat.stderr).toBe(0);
    expect(repeat.stdout).toContain(latest);

    writeFileSync(guide, "local edits");
    expect(sync().status).toBe(1);
    expect(readFileSync(guide, "utf8")).toBe("local edits");
    git(checkout, "remote", "set-url", "origin", "https://github.com/another/repo.git");
    expect(sync().stderr).toContain("Unexpected Effect origin");
  },
);

test("the helper refuses symlinks into another workspace", ({ onTestFinished }) => {
  const project = mkdtempSync(join(tmpdir(), "stack-links-"));
  onTestFinished(() => rmSync(project, { recursive: true, force: true }));
  symlinkSync(project, join(project, ".agents"));
  const result = spawnSync(
    process.execPath,
    [join(process.cwd(), "skills/stack-setup/scripts/sync-effect.mjs")],
    {
      cwd: project,
      env: { PATH: "" },
      encoding: "utf8",
    },
  );
  expect(result.status).toBe(1);
  expect(result.stderr).toContain("Expected a directory at .agents");
});
