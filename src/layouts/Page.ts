import { Effect, Schema } from "effect";
import { Head, type View } from "effect/ui";
import { Html, HtmlHead, HtmlServer } from "effect/ui/html";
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
  const Page = Html.component({
    name: "Page",
    props: Metadata,
    model: Schema.Void,
    message: Schema.Never,
  }).make({
    init: () => undefined,
    update: ({ model }) => model,
    head: ({ props: { title, description, landing } }) => [
      Head.title(`${title} — The Stack`),
      HtmlHead.meta({ name: "viewport", content: "width=device-width, initial-scale=1" }),
      HtmlHead.meta({ name: "description", content: description }),
      landing
        ? HtmlHead.meta({ name: "color-scheme", content: "light dark" })
        : HtmlHead.meta({ name: "theme-color", content: "#f7f7f3" }),
      HtmlHead.meta({ property: "og:title", content: `${title} — The Stack` }),
      HtmlHead.meta({ property: "og:description", content: description }),
      HtmlHead.meta({ property: "og:type", content: "website" }),
      HtmlHead.link({ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }),
    ],
    view: (h) =>
      h
        .el("body")
        .attrs({
          class: h.props.docs ? undefined : styles["landing-page"],
          "data-page": h.props.landing ? "home" : undefined,
        })
        .children(
          h.a.class(styles["skip-link"]).attr("href", "#main").children("Skip to content"),
          SiteHeader(h, h.props.docs ?? false),
          content?.(h),
        ),
  });

  return HtmlServer.renderToHtml(Page, metadata, { static: true }).pipe(
    Effect.map(({ head, html, failures }) => {
      if (failures.length > 0) {
        throw new AggregateError(failures, `Effect UI could not render ${metadata.title}`);
      }
      return { head, html };
    }),
  );
};
