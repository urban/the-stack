import { principles } from "../data/principles";
import {
  requireTechnology,
  technologyCatalogHref,
  technologyHref,
  type TechnologyEntry,
} from "../data/technologies";
import type { PageContent } from "../layouts/Page";
import type { ArticleHeading } from "./ArticleOutline";
import { prepareMarkdownArticle } from "./MarkdownArticle";
import notes from "./Note.module.css";
import styles from "./TechnologyReference.module.css";

const principlesHeading: ArticleHeading = {
  depth: 2,
  slug: "principles",
  text: "Principles it supports",
};
const learnHeading: ArticleHeading = { depth: 2, slug: "learn", text: "Read further" };
const relatedHeading: ArticleHeading = { depth: 2, slug: "related", text: "Related tools" };

export const prepareTechnologyReference = async (
  { id, body, data }: TechnologyEntry,
  technologies: ReadonlyArray<TechnologyEntry>,
) => {
  const related = data.related.map((slug) => requireTechnology(technologies, slug, id));
  const markdown = await prepareMarkdownArticle(body, technologyHref(id));
  const article: PageContent = (h) => [
    h.p(h.a.attr("href", technologyCatalogHref).children("← Technology catalog")),
    ...markdown.article(h),
    h.h2.id(principlesHeading.slug).children(principlesHeading.text),
    h.ul(
      data.principles.map(({ id, reason }) =>
        h.li(
          h.a.attr("href", `/docs/concepts/values-and-principles#${id}`).children(principles[id]),
          " — ",
          reason,
        ),
      ),
    ),
    h.h2.id(learnHeading.slug).children(learnHeading.text),
    h.p("Check the documentation and compatibility for the releases you actually adopt."),
    h.ul
      .class(styles["guide-list"])
      .children(
        data.resources.map(({ label, href, description }) =>
          h.li(h.a.attr("href", href).children(label), h.p(description)),
        ),
      ),
    h.h2.id(relatedHeading.slug).children(relatedHeading.text),
    h.ul(
      related.map(({ id, data }) => h.li(h.a.attr("href", technologyHref(id)).children(data.name))),
    ),
    h.p
      .class(notes.note)
      .children(
        "This catalog explains target application choices. It is not a verified compatibility matrix or a list of this website’s dependencies.",
      ),
  ];

  return {
    article,
    headings: [...markdown.headings, principlesHeading, learnHeading, relatedHeading],
  };
};
