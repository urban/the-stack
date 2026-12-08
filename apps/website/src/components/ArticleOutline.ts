import type { Html } from "effect/ui/html";
import { Eyebrow } from "./Eyebrow";
import styles from "./ArticleOutline.module.css";

export interface ArticleHeading {
  readonly depth: number;
  readonly slug: string;
  readonly text: string;
}

export const ArticleOutline = (
  h: Html.H<never>,
  headings: ReadonlyArray<ArticleHeading>,
  variant: "rail" | "compact" = "rail",
) =>
  h.nav
    .class(styles["article-outline"])
    .attrs({
      "data-variant": variant,
      "aria-label": variant === "rail" ? "On this page" : "Article sections",
    })
    .children(
      variant === "rail"
        ? Eyebrow(h, "On this page", { className: styles["nav-label"], size: "small" })
        : undefined,
      h.ul(headings.map(({ slug, text }) => h.li(h.a.attr("href", `#${slug}`).children(text)))),
    );
