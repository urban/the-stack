import { Effect, Schema } from "effect";
import { Head } from "effect/ui";
import type { View } from "effect/ui";
import { Html, HtmlHead, HtmlServer } from "effect/ui/html";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import styles from "./Page.module.css";

const Metadata = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  docs: Schema.optional(Schema.Boolean),
  landing: Schema.optional(Schema.Boolean),
});

export type PageMetadata = typeof Metadata.Type;
export type PageContent = (h: Html.H<never>) => View.Input<never>;

export const renderPage = (metadata: PageMetadata, content?: PageContent) => {
  const page = metadata.docs ? "docs" : metadata.landing ? "home" : undefined;
  const Page = Html.component({
    name: "Page",
    props: Metadata,
    model: Schema.Void,
    message: Schema.Never,
  }).make({
    init: () => undefined,
    update: ({ model }) => model,
    head: ({ props: { title, description } }) => {
      const pageTitle = `${title} — The Stack`;
      const tags = [
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "description", content: description },
        page
          ? { name: "color-scheme", content: "light dark" }
          : { name: "theme-color", content: "#f7f7f3" },
        { property: "og:title", content: pageTitle },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
      ];
      return [
        Head.title(pageTitle),
        ...tags.map(HtmlHead.meta),
        HtmlHead.link({ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }),
      ];
    },
    view: (h) =>
      h
        .el("body")
        .attrs({
          class: styles.page,
          "data-page": page,
        })
        .children(
          h.a.class(styles["skip-link"]).attr("href", "#main").children("Skip to content"),
          SiteHeader(h, h.props.docs ?? false),
          content?.(h),
          page ? SiteFooter(h) : undefined,
        ),
  });

  return HtmlServer.renderToHtml(Page, metadata, { static: true }).pipe(
    Effect.flatMap(({ head, html, failures }) =>
      failures.length > 0
        ? Effect.fail(new AggregateError(failures, `Effect UI could not render ${metadata.title}`))
        : Effect.succeed({ head, html }),
    ),
  );
};
