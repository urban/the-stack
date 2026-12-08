import type { Html } from "effect/ui/html";
import { Container } from "./Container";
import styles from "./SiteHeader.module.css";

export const SiteHeader = (h: Html.H<never>, docs: boolean) =>
  h.header.class(styles["site-header"]).children(
    Container(h, "div", { class: styles["header-inner"] }, [
      h.a
        .class(styles.wordmark)
        .attrs({ href: "/", "aria-label": "The Stack home" })
        .children("The Stack"),
      h.nav
        .class(styles["primary-nav"])
        .attr("aria-label", "Main navigation")
        .children(
          h.a
            .attrs({ href: "/docs/introduction", "aria-current": docs ? "true" : undefined })
            .children("Docs"),
          h.a.attr("href", "/llms.txt").children("Agents guide"),
        ),
      h.nav
        .class(styles["project-links"])
        .attr("aria-label", "Project links")
        .children(
          h.a
            .attr("href", "https://github.com/urban/the-stack")
            .children("GitHub ", h.span.attr("aria-hidden", "true").children("↗")),
        ),
    ]),
  );
