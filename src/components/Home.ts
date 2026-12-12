import type { Html } from "effect/ui/html";
import { ActionLink } from "./ActionLink";
import { Container } from "./Container";
import { Hero } from "./Hero";
import styles from "./Home.module.css";

const titleOpening = "Build local-first apps that";
const titleEmphasis = "embrace change";
export const homeTitle = `${titleOpening} ${titleEmphasis}`;

const principles = [
  {
    title: "Compose predictable parts.",
    description: "Use pure functions for decisions and Effect Layers to assemble services.",
  },
  {
    title: "Change a rule in one place.",
    description:
      "Give each rule a clear owner so every interface gets the same behavior when it changes.",
  },
  {
    title: "Get feedback while you work.",
    description:
      "Type checks and deterministic tests help you and your agent verify changes quickly. Effect UI DevTools and OpenTelemetry let you inspect what actually ran.",
  },
];

const homeFooter = (h: Html.H<never>) =>
  h.footer.class(styles.footer).children(
    Container(h, "div", { class: styles["footer-inner"] }, [
      h.p("© 2026 ", h.a.attr("href", "https://urban.faubion.com").children("Urban Faubion")),
      h.fieldset.class(styles.appearance).children(
        h.legend("Appearance"),
        h.div.class(styles["appearance-choices"]).children(
          ["System", "Light", "Dark"].map((label) =>
            h.label.children(
              h.input.attrs({
                type: "radio",
                name: "appearance",
                value: label.toLowerCase(),
                checked: label === "System" ? "" : undefined,
              }),
              h.span(label),
            ),
          ),
        ),
      ),
    ]),
  );

export const Home = (h: Html.H<never>) => [
  h.main.attrs({ id: "main", tabindex: "-1" }).children(
    Container(h, "div", { class: styles["home-layout"] }, [
      h.div
        .class(styles["grid-guides"])
        .attr("aria-hidden", "true")
        .children(h.span.class(styles["column-guide"])),
      Hero(h, {
        titleId: "home-title",
        title: [`${titleOpening} `, h.em(`${titleEmphasis}.`)],
        children: [
          h.p
            .class(styles["home-copy"])
            .children(
              "The Stack is an architecture guide for building with TypeScript, Effect, and coding agents. Build from parts you can combine, swap, and test independently. Use types to make invalid states unrepresentable.",
            ),
          h.div.class(styles["home-actions"]).children(
            ActionLink(h, { href: "/docs/introduction", label: "Read the guide" }),
            ActionLink(h, {
              href: "/docs/concepts/values-and-principles",
              label: "Values and principles",
              variant: "text",
              className: styles["secondary-action"],
            }),
          ),
        ],
      }),
      h.section
        .class(styles.principles)
        .attr("aria-labelledby", "principles-title")
        .children(
          h.h2.id("principles-title").children("How it works"),
          h.div
            .class(styles["principles-list"])
            .children(
              principles.map(({ title, description }) =>
                h.div.children(h.h3(title), h.p(description)),
              ),
            ),
        ),
    ]),
  ),
  homeFooter(h),
];
