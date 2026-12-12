import type { Html } from "effect/ui/html";
import { Container } from "./Container";
import styles from "./SiteFooter.module.css";

const appearances = [
  {
    name: "Light",
    path: "M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  },
  { name: "Dark", path: "M20.9 13.3A9 9 0 1 1 10.7 3a7 7 0 0 0 10.2 10.3Z" },
  {
    name: "System",
    path: "M4 5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm5 16h6",
  },
];

export const SiteFooter = (h: Html.H<never>) =>
  h.footer.class(styles.footer).children(
    Container(h, "div", { class: styles["footer-inner"] }, [
      h.p("© 2026 ", h.a.attr("href", "https://urban.faubion.com").children("Urban Faubion")),
      h.fieldset
        .class(styles.appearance)
        .attr("aria-label", "Appearance")
        .children(
          appearances.map(({ name, path }) =>
            h.label.attr("title", name).children(
              h.input.attrs({
                type: "radio",
                name: "appearance",
                value: name.toLowerCase(),
                checked: name === "System" ? "" : undefined,
                "aria-label": name,
              }),
              h.svg
                .attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" })
                .children(h.path.attr("d", path)),
            ),
          ),
        ),
    ]),
  );
