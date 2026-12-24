// @ts-check
import { execFileSync } from "node:child_process";
import { lstatSync } from "node:fs";

const upstream = "https://github.com/Effect-TS/effect.git";
const repos = ".agents/context/repos";
const target = `${repos}/effect`;
const shallow = ["--depth=1", "--no-tags", "--no-recurse-submodules"];

/** @param {string[]} args */
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
/** @param {string[]} args */
const effect = (...args) => git("-C", target, ...args);

/** @param {string} path */
const stat = (path) => lstatSync(path, { throwIfNoEntry: false });

const sync = () => {
  for (const path of [".agents", ".agents/context", repos, target, `${target}/.git`]) {
    const entry = stat(path);
    if (entry && !entry.isDirectory()) {
      throw new Error(`Expected a directory at ${path}. Preserve the existing entry.`);
    }
  }
  if (stat(".git")) {
    if (git("ls-files", "--", repos)) {
      throw new Error(`Found tracked files in ${repos}. Review them before continuing.`);
    }
    git("check-ignore", "--", `${repos}/`);
  }

  if (!stat(`${target}/.git`)) {
    // Git accepts an empty destination and refuses to overwrite other files.
    git("clone", ...shallow, "--single-branch", upstream, target);
  } else {
    const origin = effect("config", "--get", "remote.origin.url");
    if (
      !/^(?:https:\/\/github\.com\/|git@github\.com:)Effect-TS\/effect(?:\.git)?$/i.test(origin)
    ) {
      throw new Error(`Unexpected Effect origin at ${target}.`);
    }
    if (effect("status", "--porcelain", "--untracked-files=normal")) {
      throw new Error(`Preserve local changes in ${target} before refreshing.`);
    }
    // A depth-one fetch can omit the previous tip. Leave local branches intact.
    effect("fetch", ...shallow, "origin", "HEAD");
    effect("switch", "--quiet", "--detach", "--no-overwrite-ignore", "FETCH_HEAD");
  }

  if (!stat(`${target}/LLMS.md`)?.isFile()) {
    throw new Error(`Missing ${target}/LLMS.md.`);
  }
  return `${target} at ${effect("rev-parse", "HEAD")}`;
};

try {
  process.stdout.write(sync() + "\n");
} catch (error) {
  process.stderr.write((error instanceof Error ? error.message : String(error)) + "\n");
  process.exitCode = 1;
}
