import { Schema } from "effect";
import { parse } from "yaml";
import { decodeTechnology } from "./technologies";

export const sectionOrder = ["Start here", "Concepts", "In practice", "References"] as const;

const Article = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  section: Schema.Literals(sectionOrder),
  order: Schema.Natural,
});

export const decodeArticle = Schema.decodeUnknownSync(Article);

export function readContent<A>(path: string, source: string, decode: (input: unknown) => A) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!frontmatter) {
    throw new Error(`Missing frontmatter in ${path}`);
  }
  try {
    return {
      body: source.slice(frontmatter[0].length),
      data: decode(parse(frontmatter[1])),
    };
  } catch (error) {
    throw new Error(`Invalid frontmatter in ${path}`, { cause: error });
  }
}

const collect = <A>(
  sources: Record<string, string>,
  directory: string,
  decode: (input: unknown) => A,
) =>
  Object.entries(sources).map(([path, source]) => ({
    source,
    id: path.slice(directory.length, -".md".length),
    ...readContent(path, source, decode),
  }));

export const docs = collect(
  import.meta.glob<string>("../content/docs/**/*.md", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
  "../content/docs/",
  decodeArticle,
).sort(
  (a, b) =>
    sectionOrder.indexOf(a.data.section) - sectionOrder.indexOf(b.data.section) ||
    a.data.order - b.data.order,
);

export const technologies = collect(
  import.meta.glob<string>("../content/technologies/*.md", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
  "../content/technologies/",
  decodeTechnology,
).sort((a, b) => a.data.name.localeCompare(b.data.name));

export const documentationHref = (id: string) => `/docs/${id}`;
