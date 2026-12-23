import type { Html } from "effect/ui/html";
import { docs, documentationHref } from "../data/content";
import type { PageContent } from "../layouts/Page";
import { ActionLink } from "./ActionLink";
import { Container } from "./Container";
import { Hero } from "./Hero";
import styles from "./Home.module.css";

const titleOpening = "Build apps";
const titleEmphasis = "easy to change";
export const homeTitle = `${titleOpening} that are ${titleEmphasis}`;

const agentGuide = "https://the-stack.urbanfaubion.com/llms.txt";

const workflowSteps = (h: Html.H<never>) => [
  {
    title: "Define the promise.",
    description: h.p("When the app says “saved,” can I close it? Can a teammate see my work?"),
  },
  {
    title: "Identify the owner.",
    description: h.p(
      "The device can confirm a local save. Only the team service can confirm receipt.",
    ),
  },
  {
    title: "Choose the simplest design.",
    description: h.p("Save a private draft locally. Add delivery when someone needs to share it."),
  },
  {
    title: "Verify the result.",
    description: h.p(
      "Reopen the draft offline. Lose a reply during sharing and check for duplicates.",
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
    slug: "local-and-distributed",
    icon: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0Zm0 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
    description: "Decide what survives a restart, works offline or needs agreement.",
  },
  {
    slug: "effect-ui-integration",
    icon: "M3 4h18v16H3zM3 9h18M8 9v11M6 6.5h.01M9 6.5h.01",
    description: "Decide which work survives navigation and how to handle late replies.",
  },
  {
    slug: "automated-checks",
    icon: "M2 12h5l3-8 4 16 3-8h5",
    description: "Choose a test that can expose a mistake. Decide when tracing helps.",
  },
].map(({ slug, ...concept }) => {
  const id = `concepts/${slug}`;
  const page = docs.find((doc) => doc.id === id);
  if (!page) {
    throw new Error(`Missing homepage concept: ${id}`);
  }
  return { ...concept, title: page.data.title, href: documentationHref(id) };
});

export const Home: PageContent = (h) =>
  h.main.attrs({ id: "main", tabindex: "-1", class: styles.home }).children(
    Container(h, "div", { class: styles["home-layout"] }, [
      h.div.class(styles.intro).children(
        Hero(h, {
          titleId: "home-title",
          title: [h.span(titleOpening), " that are ", h.em(`${titleEmphasis}.`)],
          children: [
            h.p
              .class(styles["home-copy"])
              .children(
                "The Stack helps people and coding agents design local-first and distributed applications with TypeScript and Effect. See one working example in ",
                h.a
                  .attr("href", "https://github.com/urban/the-stack-mono")
                  .children("The Stack Mono"),
                ".",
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
            " and trace one action. Define the promise. Identify the owner. Choose the simplest design and explain what would change it. Show how to verify the result. Leave files unchanged.",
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
