import type { Html } from "effect/ui/html";
import { docs, documentationHref } from "../data/content";
import type { PageContent } from "../layouts/Page";
import { ActionLink } from "./ActionLink";
import { Container } from "./Container";
import { Hero } from "./Hero";
import styles from "./Home.module.css";

const titleOpening = "Build local-first";
const titleEmphasis = "embrace change";
export const homeTitle = `${titleOpening} apps that ${titleEmphasis}`;

const agentGuide = "https://the-stack.urbanfaubion.com/llms.txt";

const workflowSteps = (h: Html.H<never>) => [
  {
    title: "Point your agent at The Stack.",
    description: h.p(
      "Give your coding agent the ",
      h.a.attr("href", "/llms.txt").children("Agents guide"),
      " so it understands the architecture, tools, and conventions.",
    ),
  },
  {
    title: "Set up your project.",
    description: h.p(
      "Use the ",
      h.a.attr("href", "/docs/skills#set-up-a-new-project").children("setup skill"),
      " to start a new project or the ",
      h.a.attr("href", "/docs/skills#adopt-the-stack").children("adoption skill"),
      " to migrate an existing one.",
    ),
  },
  {
    title: "Build and iterate.",
    description: h.p(
      "Review the specification with your agent, compare it with the ",
      h.a.attr("href", "/docs/concepts/local-first-application").children("reference design"),
      ", and review standards and dependencies with the ",
      h.a.attr("href", "/docs/skills#update-a-stack-project").children("update skill"),
      ".",
    ),
  },
];

const concepts = [
  {
    slug: "application-composition",
    icon: "M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5",
    description: "Decide where rules live and how they connect to services.",
  },
  {
    slug: "local-first-application",
    icon: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0Zm0 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
    description: "Follow a note from the browser or CLI to a shared SQLite database.",
  },
  {
    slug: "effect-ui-integration",
    icon: "M3 4h18v16H3zM3 9h18M8 9v11M6 6.5h.01M9 6.5h.01",
    description: "Model user interactions and test them in an Effect UI workbench.",
  },
  {
    slug: "automated-checks",
    icon: "M2 12h5l3-8 4 16 3-8h5",
    description: "Choose the right test for each failure and trace a real operation.",
  },
].map(({ slug, ...concept }) => {
  const id = `concepts/${slug}`;
  const page = docs.find((doc) => doc.id === id);
  if (!page) throw new Error(`Missing homepage concept: ${id}`);
  return { ...concept, title: page.data.title, href: documentationHref(id) };
});

export const Home: PageContent = (h) =>
  h.main.attrs({ id: "main", tabindex: "-1", class: styles.home }).children(
    Container(h, "div", { class: styles["home-layout"] }, [
      h.div.class(styles.intro).children(
        Hero(h, {
          titleId: "home-title",
          title: [h.span(titleOpening), " apps that ", h.em(`${titleEmphasis}.`)],
          children: [
            h.p
              .class(styles["home-copy"])
              .children(
                "The Stack is an architecture guide for building with TypeScript, Effect, and coding agents. Review what each part accepts, returns, and stores before reading its implementation. Explore ",
                h.a
                  .attr("href", "https://github.com/urban/the-stack-mono")
                  .children("The Stack Mono"),
                ", a working Notes app for the browser and CLI.",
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
      ),
      h.section
        .class(styles.prompt)
        .attr("aria-labelledby", "prompt-title")
        .children(
          h.h2.id("prompt-title").children("Ask your agent"),
          h.code(
            "Read ",
            h.a.attr("href", agentGuide).children(agentGuide),
            " and trace one operation. Show me its specification, what it stores or exposes, and a test for what happens when it fails. Leave the project unchanged.",
          ),
        ),
      h.section
        .class(styles.principles)
        .attr("aria-labelledby", "principles-title")
        .children(
          h.h2.id("principles-title").children("How it works"),
          h.div
            .class(styles["principles-list"])
            .children(
              workflowSteps(h).map(({ title, description }, index) =>
                h.div.children(
                  h.span.attr("aria-hidden", "true").children(`0${index + 1}`),
                  h.h3(title),
                  description,
                ),
              ),
            ),
        ),
      h.nav
        .class(styles.concepts)
        .attr("aria-labelledby", "concepts-title")
        .children(
          h.h2.id("concepts-title").children("Core concepts"),
          h.div
            .class(styles["concepts-list"])
            .children(
              concepts.map(({ href, icon, title, description }) =>
                h.a
                  .attr("href", href)
                  .children(
                    h.svg
                      .attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" })
                      .children(h.path.attr("d", icon)),
                    h.h3(title),
                    h.p(description),
                    h.span("Learn more ", h.span.attr("aria-hidden", "true").children("→")),
                  ),
              ),
            ),
        ),
    ]),
  );
