import type { Html } from "effect/ui/html";
import { technologyCatalogHref } from "../data/routes";
import type { PageContent } from "../layouts/Page";
import { ActionLink } from "./ActionLink";
import { Container } from "./Container";
import { Hero } from "./Hero";
import styles from "./Home.module.css";

const titleOpening = "Build apps";
const titleEmphasis = "easy to change";
export const homeTitle = `${titleOpening} that are ${titleEmphasis}`;
export const homeDescription =
  "The Stack is a guide to building composable apps with TypeScript and Effect. It gives you and your coding agents a shared set of principles for every project.";

const agentGuide = "https://the-stack.urbanfaubion.com/llms.txt";

const concepts = [
  {
    title: "Design principles",
    href: "/docs/concepts/values-and-principles",
    description:
      "When there’s no clear answer, shared principles help you and your agent weigh tradeoffs and decide which assumptions to test.",
  },
  {
    title: "Technology choices",
    href: technologyCatalogHref,
    description:
      "TypeScript and Effect put these principles into practice. A module’s interface tells you what it needs, what it returns and how it can fail.",
  },
  {
    title: "Tight feedback loops",
    href: "/docs/concepts/automated-checks",
    description:
      "Type checks, linting and tests catch mistakes early. You and your agent can iterate faster and focus code reviews on design.",
  },
];

const Prompt = (
  h: Html.H<never>,
  options: {
    readonly title?: string;
    readonly label: string;
    readonly start: string;
    readonly end: string;
  },
) => {
  const box = options.title ? h.section.attr("aria-labelledby", "prompt-title") : h.div;
  return box
    .class(styles.prompt)
    .children(
      h.div.children(
        options.title ? h.h3.id("prompt-title").children(options.title) : undefined,
        h.code(options.start, h.a.attr("href", agentGuide).children(agentGuide), options.end),
        h.span.attr("role", "status").children(""),
      ),
      h.button
        .attrs({ type: "button", "aria-label": options.label, "data-copy-prompt": "", hidden: "" })
        .children("Copy"),
    );
};

const Skills = (h: Html.H<never>) =>
  h.div
    .class(styles.skills)
    .children(
      h.div.children(
        h.h3("Start a new app"),
        h.p(
          "Give ",
          h.a.attr("href", "/docs/skills#set-up-a-new-project").children(h.code("stack-setup")),
          " an empty directory and a feature request. It designs, builds and tests the first version.",
        ),
      ),
      h.div.children(
        h.h3("Adopt incrementally"),
        h.p(
          h.a.attr("href", "/docs/skills#adopt-the-stack").children(h.code("stack-adopt")),
          " helps you migrate one feature at a time, with a plan to protect data and roll back changes.",
        ),
      ),
      h.div.children(
        h.h3("Keep a project current"),
        h.p(
          h.a.attr("href", "/docs/skills#update-a-stack-project").children(h.code("stack-update")),
          " checks your project against The Stack’s standards and flags dependency upgrades that could break your app.",
        ),
      ),
    );

export const Home: PageContent = (h) =>
  h.main.attrs({ id: "main", tabindex: "-1", class: styles.home }).children(
    Container(h, "div", { class: styles["home-layout"] }, [
      h.div.class(styles.intro).children(
        Hero(h, {
          titleId: "home-title",
          title: [h.span(titleOpening), " that are ", h.em(`${titleEmphasis}.`)],
          children: [
            h.p.class(styles["home-copy"]).children(homeDescription),
            h.div.class(styles["home-actions"]).children(
              ActionLink(h, { href: "#how-it-works", label: "Explore with your agent" }),
              ActionLink(h, {
                href: "/docs/introduction",
                label: "Read the guide",
                variant: "text",
                className: styles["secondary-action"],
              }),
            ),
          ],
        }),
      ),
      h.nav
        .class(styles.section)
        .attr("aria-labelledby", "concepts-title")
        .children(
          h.h2.id("concepts-title").children("Core concepts"),
          h.p(
            "Give each module one job. Separate its specification from its implementation. Small interfaces let you reuse modules in new combinations and change them independently.",
          ),
          h.div
            .class(styles.concepts)
            .children(
              concepts.map(({ href, title, description }) =>
                h.div.children(
                  h.h3(
                    h.a
                      .attr("href", href)
                      .children(title, h.span.attr("aria-hidden", "true").children(" →")),
                  ),
                  h.p(description),
                ),
              ),
            ),
        ),
      h.section
        .class(styles.section)
        .attr("aria-labelledby", "how-it-works")
        .children(
          h.h2.id("how-it-works").children("How it works"),
          h.p(
            "Ask your coding agent to explore the ",
            h.a.attr("href", "/llms.txt").children("guide"),
            " with you. There’s nothing to install.",
          ),
          Prompt(h, {
            title: "Ask your agent",
            label: "Copy agent prompt",
            start: "Read ",
            end: " and explore the linked guides. What is The Stack, and why should I use it? Ask what I’m building and help me weigh the tradeoffs.",
          }),
          h.p(
            "When you’re ready to build, ",
            h.a.attr("href", "/docs/skills#load-a-skill").children("load a skill"),
            " and call it by name. Each needs your approval before making changes.",
          ),
          Skills(h),
        ),
      h.section
        .class(styles.section)
        .attr("aria-labelledby", "toolkit-title")
        .children(
          h.h2.id("toolkit-title").children("Make it part of your toolkit"),
          h.p(
            "Add this to ",
            h.code("AGENTS.md"),
            " so each session starts with the same principles and tools.",
          ),
          Prompt(h, {
            label: "Copy project instructions",
            start: "Follow ",
            end: " and this project’s conventions. Separate specifications from implementations, reuse modules where they fit and check each change as you go.",
          }),
        ),
    ]),
  );
