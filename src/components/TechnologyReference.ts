import { Effect } from "effect";
import { technologyCatalogHref, technologyHref } from "../data/routes";
import type { TechnologyEntry } from "../data/technologies";
import type { PageContent } from "../layouts/Page";
import type { ArticleHeading } from "./ArticleOutline";
import { prepareMarkdownArticle } from "./MarkdownArticle";

const references: ArticleHeading = { depth: 2, slug: "learn", text: "References" };

export const prepareTechnologyReference = Effect.fn("prepareTechnologyReference")(function* ({
  id,
  body,
  data,
}: TechnologyEntry) {
  const markdown = yield* prepareMarkdownArticle(body, technologyHref(id));
  const article: PageContent = (h) => [
    h.p(h.a.attr("href", technologyCatalogHref).children("← Technology catalog")),
    // Keep bookmarks to the former sections usable after moving links into the text.
    h.span.id("principles"),
    ...markdown.article(h),
    h.span.id("related"),
    h.h2.id(references.slug).children(references.text),
    h.ul(data.resources.map(({ label, href }) => h.li(h.a.attr("href", href).children(label)))),
  ];
  return { article, headings: [...markdown.headings, references] };
});
