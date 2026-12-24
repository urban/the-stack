import type { Html } from "effect/ui/html";
import manifest from "../../package.json" with { type: "json" };
import { Container } from "./Container";
import styles from "./SiteFooter.module.css";

export const SiteFooter = (h: Html.H<never>) =>
  h.footer.class(styles.footer).children(
    Container(h, "div", { class: styles["footer-inner"] }, [
      h.p(
        "© 2026 ",
        h.a.attr("href", "https://urban.faubion.com").children("Urban Faubion"),
        h.span.class(styles.separator).children(" · "),
        h.a.attrs({ href: "/license.txt", rel: "license" }).children("MIT License"),
      ),
      h.span.class(styles.version).children(`v${manifest.version}`),
      h.a
        .class(styles.github)
        .attrs({ href: "https://github.com/urban/the-stack", "aria-label": "GitHub" })
        .children(
          h.svg
            .attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" })
            .children(
              h.path.attr(
                "d",
                "M9 22v-3c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-2.6c3.3-.4 6.7-1.6 6.7-7A5.2 5.2 0 0 0 19.2 5c.1-.4.6-1.8-.2-4 0 0-1.3-.3-4.6 1.7A14 14 0 0 0 9.6 2.7C6.3.7 5 1 5 1c-.8 2.2-.3 3.6-.2 4a5.2 5.2 0 0 0-1.5 3.4c0 5.4 3.4 6.6 6.7 7A3.4 3.4 0 0 0 9 18v1",
              ),
            ),
        ),
    ]),
  );
