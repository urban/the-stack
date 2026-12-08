import type { Html } from "effect/ui/html";
import type { Navigation } from "../data/navigation";
import { Eyebrow } from "./Eyebrow";
import styles from "./DocsNavigation.module.css";

export const DocsNavigation = (
  h: Html.H<never>,
  navigation: Navigation,
  {
    currentPath,
    parent,
    variant = "sidebar",
  }: {
    currentPath: string;
    parent?: string;
    variant?: "sidebar" | "mobile";
  },
) =>
  h.nav
    .class(styles["docs-navigation"])
    .attrs({ "data-variant": variant, "aria-label": "Documentation" })
    .children(
      navigation.map(({ label, pages }) =>
        h.div.class(styles["nav-group"]).children(
          Eyebrow(h, label, { className: styles["nav-label"], size: "small" }),
          h.ul(
            pages.map(({ title, href }) =>
              h.li(
                h.a
                  .attrs({
                    href,
                    "aria-current":
                      currentPath === href ? "page" : parent === href ? "true" : undefined,
                  })
                  .children(title),
              ),
            ),
          ),
        ),
      ),
    );
