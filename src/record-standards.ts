import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { Data, Effect, Schema } from "effect";
import { publicationRoutes } from "./data/routes.ts";
import { sourceText } from "./data/source-text.ts";
import { standardsHistory } from "./data/standards.ts";

class StandardsError extends Data.TaggedError("StandardsError")<{
  readonly message: string;
  readonly cause?: unknown;
}> {}

const attempt = <A>(message: string, run: () => A) =>
  Effect.try({ try: run, catch: (cause) => new StandardsError({ message, cause }) });
const file = "standards.json";
const git = (...args: Array<string>) =>
  attempt(`Could not run git ${args[0]} for standards`, () =>
    sourceText(execFileSync("git", args), `git ${args.join(" ")}`),
  );
const historyJson = Schema.fromJsonString(Schema.Array(Schema.Unknown), { space: 2 });
const decode = Schema.decodeUnknownEffect(historyJson);

const preserve = Effect.fn("standards.preserve")(function* (
  base: string,
  next: ReadonlyArray<unknown>,
) {
  const previous = yield* decode(yield* git("show", `${base}:${file}`));
  if (!isDeepStrictEqual(next.slice(0, previous.length), previous)) {
    return yield* new StandardsError({
      message: "Preserve the existing standards.json history and rerun pnpm standards:sync",
    });
  }
});

// Lefthook runs after staging repairs. Only the index supplies the content to record.
const sync = Effect.fn("standards.sync")(function* () {
  const source = yield* git("show", `:${file}`);
  const local = yield* attempt("Could not read standards.json", () =>
    sourceText(readFileSync(file), file),
  );
  if (local !== source) {
    return yield* new StandardsError({ message: `Review unstaged changes in ${file}` });
  }
  const pending = yield* decode(source);
  if ((yield* git("ls-tree", "--name-only", "HEAD", "--", file)).trim()) {
    yield* preserve("HEAD", pending);
  }
  const inputs = yield* git("ls-files", "-z", "src/content/docs", "src/content/technologies");
  const topics: Record<string, string> = {};
  const paths = inputs.split("\0").filter((name) => name.endsWith(".md"));
  for (const { path, href } of yield* publicationRoutes(paths)) {
    topics[href] = yield* git("show", `:${path}`);
  }
  topics["/llms.txt"] = yield* git("show", ":src/pages/llms.txt.ts");
  const history = yield* attempt("Cannot record invalid standards", () =>
    standardsHistory(pending, topics),
  );
  const output = (yield* Schema.encodeEffect(historyJson)(history)) + "\n";
  if (source !== output) {
    yield* attempt("Could not write standards.json", () => writeFileSync(file, output));
    yield* git("add", "--", file);
  }
});

const main = Effect.fn("standards")(function* (args: Array<string>) {
  if (args.length === 0) {
    return yield* sync();
  }
  const [mode, base] = args;
  if (args.length !== 2 || mode !== "--check-base" || !/^[a-f0-9]{40}$/.test(base)) {
    return yield* new StandardsError({
      message: "Expected --check-base and a full Git commit SHA",
    });
  }
  // CI checks the proposed merge against its exact base without writing to the index.
  const proposed = yield* decode(yield* git("show", `HEAD:${file}`));
  yield* preserve(base, proposed);
});

Effect.runSync(main(process.argv.slice(2)));
