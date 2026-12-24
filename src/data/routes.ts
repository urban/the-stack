import { Data, Effect, Schema } from "effect";
import { documentationRedirects } from "./redirects.ts";

export const DocumentId = Schema.String.check(
  Schema.isPattern(/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/),
).pipe(Schema.brand("DocumentId"));
export const TechnologySlug = Schema.String.check(Schema.isPattern(/^[a-z0-9-]+$/)).pipe(
  Schema.brand("TechnologySlug"),
);
const ArticleHref = Schema.String.check(
  Schema.isPattern(/^\/docs\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/),
).pipe(Schema.brand("ArticleHref"));
export type ArticleHref = typeof ArticleHref.Type;
export const MarkdownHref = Schema.String.check(
  Schema.isPattern(/^\/docs\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\.md$/),
).pipe(Schema.brand("MarkdownHref"));
export type MarkdownHref = typeof MarkdownHref.Type;
export const markdownHref = (article: ArticleHref) => MarkdownHref.make(`${article}.md`);

export const documentationHref = (id: typeof DocumentId.Type) => ArticleHref.make(`/docs/${id}`);
export const technologyCatalogId = DocumentId.make("references/technologies");
export const technologyCatalogHref = documentationHref(technologyCatalogId);
export const technologyHref = (slug: typeof TechnologySlug.Type) =>
  ArticleHref.make(`${technologyCatalogHref}/${slug}`);

class RouteError extends Data.TaggedError("RouteError")<{
  readonly message: string;
  readonly cause?: unknown;
}> {}

const identify = (path: string) => {
  const directory = "src/content/technologies/";
  const docs = "src/content/docs/";
  if (!path.endsWith(".md") || !(path.startsWith(docs) || path.startsWith(directory))) {
    throw new Error("Expected a Markdown source under docs or technologies");
  }
  if (path.startsWith(directory)) {
    const id = TechnologySlug.make(path.slice(directory.length, -3));
    return { kind: "technology", path, id, href: technologyHref(id) } as const;
  }
  const id = DocumentId.make(path.slice(docs.length, -3));
  return { kind: "document", path, id, href: documentationHref(id) } as const;
};

// A canonical article owns both HTML and Markdown. Check before either output or
// the standards recorder can overwrite a previous entry with the same key.
export const publicationRoutes = Effect.fn("publicationRoutes")(function* (
  paths: ReadonlyArray<string>,
) {
  const owners = new Map(Object.keys(documentationRedirects).map((href) => [href, "a redirect"]));
  const routes = [];
  for (const path of paths) {
    const route = yield* Effect.try({
      try: () => identify(path),
      catch: (cause) => new RouteError({ message: `Invalid content path: ${path}`, cause }),
    });
    const owner = owners.get(route.href);
    if (owner) {
      return yield* new RouteError({
        message: `${route.href} is claimed by both ${owner} and ${path}`,
      });
    }
    owners.set(route.href, path);
    routes.push(route);
  }
  return routes;
});
