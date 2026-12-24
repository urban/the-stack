import { ArticleOutline } from "../components/ArticleOutline";
import type { ArticleHeading } from "../components/ArticleOutline";
import { Container } from "../components/Container";
import { DocsNavigation } from "../components/DocsNavigation";
import { initialCopyState } from "../components/copy-markdown";
import { markdownActionsView } from "../components/MarkdownActions";
import contentStyles from "../components/DocsContent.module.css";
import noteStyles from "../components/Note.module.css";
import { markdownHref } from "../data/routes";
import type { ArticleHref } from "../data/routes";
import type { Navigation } from "../data/navigation";
import { renderPage } from "./Page";
import type { PageContent, PageMetadata } from "./Page";
import styles from "./Docs.module.css";

export interface DocsPage extends Pick<PageMetadata, "title" | "description"> {
  readonly path: ArticleHref;
  readonly parent?: ArticleHref;
  readonly headings: ReadonlyArray<ArticleHeading>;
}

export const renderDocs = (
  { title, description, path: currentPath, parent, headings }: DocsPage,
  navigation: Navigation,
  article: PageContent,
) => {
  const pages = navigation.flatMap(({ pages }) => pages);
  const index = pages.findIndex(({ href }) => href === (parent ?? currentPath));
  const previous = parent ? pages[index] : pages[index - 1];
  const next = index < 0 || parent ? undefined : pages[index + 1];
  const outline = headings.filter(({ depth }) => depth === 2);
  const hasOutline = outline.length > 0;

  return renderPage({ title, description, docs: true }, (h) =>
    Container(h, "div", { class: styles["docs-shell"] }, [
      h.aside
        .class(styles["docs-sidebar"])
        .attr("aria-label", "Docs navigation")
        .children(
          h.div
            .class(styles["docs-sidebar-content"])
            .children(DocsNavigation(h, navigation, { currentPath, parent })),
        ),
      h.div
        .class(styles["mobile-menus"])
        .children(
          h.details
            .class(styles["mobile-docs-menu"])
            .children(
              h.summary("Browse docs"),
              DocsNavigation(h, navigation, { currentPath, parent, variant: "mobile" }),
            ),
          hasOutline
            ? h.details
                .class(styles["page-outline"])
                .children(h.summary("On this page"), ArticleOutline(h, outline, "compact"))
            : undefined,
        ),
      h.main
        .class(styles["docs-main"])
        .attrs({ id: "main", tabindex: "-1" })
        .children(
          h.nav
            .class(styles.breadcrumbs)
            .attr("aria-label", "Breadcrumb")
            .children(
              h.a.attr("href", "/").children("The Stack"),
              h.span.attr("aria-hidden", "true").children("/"),
              h.a.attr("href", "/docs/introduction").children("Docs"),
              h.span.attr("aria-hidden", "true").children("/"),
              parent && previous
                ? [
                    h.a.attr("href", parent).children(previous.title),
                    h.span.attr("aria-hidden", "true").children("/"),
                  ]
                : undefined,
              h.span(title),
            ),
          h.header
            .class(styles["doc-heading"])
            .attr("data-doc-heading", "")
            .children(
              h.h1(title),
              h.p.class(styles["doc-summary"]).children(description),
              markdownActionsView(
                h,
                { href: markdownHref(currentPath), clipboardAvailable: false },
                initialCopyState,
              ),
            ),
          h.article.class(contentStyles["doc-content"], noteStyles.content).children(article(h)),
          h.nav
            .class(styles["page-navigation"])
            .attr("aria-label", "Previous and next pages")
            .children(
              previous
                ? h.a
                    .attrs({ href: previous.href, rel: "prev" })
                    .children(h.span("← Previous page"), h.strong(previous.title))
                : h.span.attr("aria-hidden", "true"),
              next
                ? h.a
                    .class(styles["next-page"])
                    .attrs({ href: next.href, rel: "next" })
                    .children(h.span("Next page →"), h.strong(next.title))
                : undefined,
            ),
        ),
      hasOutline
        ? h.aside
            .class(styles["docs-toc"])
            .attr("aria-label", "Article outline")
            .children(h.div.class(styles["toc-inner"]).children(ArticleOutline(h, outline)))
        : undefined,
    ]),
  );
};
