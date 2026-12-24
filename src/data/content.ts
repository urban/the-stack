import { Data, Effect, Schema } from "effect";
import { parse } from "yaml";
import { publicationRoutes } from "./routes";
import { decodeTechnology } from "./technologies";

export const sectionOrder = ["Start here", "Concepts", "In practice", "References"] as const;
const Text = Schema.NonEmptyString.check(Schema.isTrimmed());
const Article = Schema.Struct({
  title: Text,
  description: Text,
  section: Schema.Literals(sectionOrder),
  order: Schema.Natural,
});
export const decodeArticle = Schema.decodeUnknownSync(Article);

class ContentError extends Data.TaggedError("ContentError")<{
  readonly message: string;
  readonly cause?: unknown;
}> {}

export function readContent<A>(path: string, source: string, decode: (input: unknown) => A) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!frontmatter) {
    return Effect.fail(new ContentError({ message: `Missing frontmatter in ${path}` }));
  }
  return Effect.try({
    try: () => ({ body: source.slice(frontmatter[0].length), data: decode(parse(frontmatter[1])) }),
    catch: (cause) => new ContentError({ message: `Invalid frontmatter in ${path}`, cause }),
  });
}

const loadContent = Effect.fn("loadContent")(function* (sources: Record<string, string>) {
  const paths = Object.keys(sources).map((key) => key.slice(1));
  const routes = yield* publicationRoutes(paths);
  const articles = [];
  const references = [];
  for (const { kind, id, href, path } of routes) {
    const source = sources[`/${path}`];
    if (kind === "document") {
      articles.push({ id, href, source, ...(yield* readContent(path, source, decodeArticle)) });
    } else {
      references.push({
        id,
        href,
        source,
        ...(yield* readContent(path, source, decodeTechnology)),
      });
    }
  }
  return {
    docs: articles.sort(
      (a, b) =>
        sectionOrder.indexOf(a.data.section) - sectionOrder.indexOf(b.data.section) ||
        a.data.order - b.data.order,
    ),
    technologies: references.sort((a, b) => a.data.name.localeCompare(b.data.name)),
  };
});

// Vite supplies an in-memory snapshot. Invalid input stops module initialization.
export const { docs, technologies } = Effect.runSync(
  loadContent(
    import.meta.glob<string>(["/src/content/docs/**/*.md", "/src/content/technologies/**/*.md"], {
      eager: true,
      query: "?raw",
      import: "default",
    }),
  ),
);
