// @ts-check
import { lstatSync, readdirSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";

const inspect = () => {
  if (process.argv.length !== 2) {
    throw new Error("Run without arguments in the destination.");
  }
  const target = realpathSync(".");
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (entry.isFile() && ["AGENTS.md", ".gitignore"].includes(entry.name)) {
      continue;
    }
    if (entry.isDirectory() && [".git", ".agents", ".dotai"].includes(entry.name)) {
      continue;
    }
    throw new Error(`Existing entry: ${entry.name}. Preserve this directory.`);
  }
  for (let dir = dirname(target); ; dir = dirname(dir)) {
    const workspace = join(dir, "pnpm-workspace.yaml");
    if (lstatSync(workspace, { throwIfNoEntry: false })) {
      throw new Error(`Choose a directory outside the existing workspace at ${workspace}.`);
    }
    if (dirname(dir) === dir) {
      break;
    }
  }
  return target;
};

try {
  process.stdout.write(inspect() + "\n");
} catch (error) {
  process.stderr.write((error instanceof Error ? error.message : String(error)) + "\n");
  process.exitCode = 1;
}
