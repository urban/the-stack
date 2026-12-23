import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { Schema } from "effect";
import { standardsHistory } from "./data/standards.ts";

// Run after Lefthook stages automatic fixes. Read the index, never drafts on disk.
const git = (...args: Array<string>) => execFileSync("git", args, { encoding: "utf8" });
const file = "standards.json";
const staged = (path: string) => git("show", `:${path}`);
const source = staged(file);
if (readFileSync(file, "utf8") !== source) {
  throw new Error(`Review unstaged changes in ${file}`);
}
const readHistory = Schema.decodeUnknownSync(Schema.fromJsonString(Schema.Array(Schema.Unknown)));
const pending = readHistory(source);
if (git("ls-tree", "--name-only", "HEAD", "--", file).trim()) {
  const committed = readHistory(git("show", `HEAD:${file}`));
  if (!isDeepStrictEqual(pending.slice(0, committed.length), committed)) {
    throw new Error("Preserve the existing standards.json history and rerun pnpm standards:sync");
  }
}
const inputs = git("ls-files", "-z", "src/content/docs", "src/content/technologies")
  .split("\0")
  .filter((name) => name.endsWith(".md"));
const topics = Object.fromEntries(
  inputs.map((path) => [
    path
      .replace(/^src\/content\/technologies\//, "/docs/references/technologies/")
      .replace(/^src\/content\//, "/")
      .slice(0, -3),
    staged(path),
  ]),
);
topics["/llms.txt"] = staged("src/pages/llms.txt.ts");
const history = standardsHistory(pending, topics);
const output = JSON.stringify(history, undefined, 2) + "\n";
if (source !== output) {
  writeFileSync(file, output);
  git("add", "--", file);
}
