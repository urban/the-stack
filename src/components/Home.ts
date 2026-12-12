import type { Html } from "effect/ui/html";
import { ActionLink } from "./ActionLink";
import { Container } from "./Container";
import { Eyebrow } from "./Eyebrow";
import { Hero } from "./Hero";
import styles from "./Home.module.css";

export const Home = (h: Html.H<never>) =>
  h.main.attrs({ id: "main", tabindex: "-1" }).children(
    Hero(h, {
      eyebrow: "A blueprint for agent-assisted development",
      titleId: "home-title",
      title: ["Give your agents ", h.br, "a stack you can trust."],
      children: [
        h.p
          .class(styles["home-deck"])
          .children("Clear contracts. Composable capabilities.", h.br, "Confidence to change."),
        h.p
          .class(styles["home-copy"])
          .children(
            "Give people and agents one coherent way to build. Define what each capability guarantees, compose through its contract, and make the right path easier to follow as the product evolves.",
          ),
        ActionLink(h, {
          href: "/docs/introduction",
          label: "Explore the docs",
          variant: "text",
          className: styles["home-link"],
        }),
      ],
    }),
    Container(
      h,
      "section",
      { class: styles["home-closing"], "aria-labelledby": "reading-title" },
      h.div
        .class(styles["reading-invitation"])
        .children(
          Eyebrow(h, "Start reading", { tone: "inverse", className: styles["invitation-label"] }),
          h.h2
            .id("reading-title")
            .children("Make your next change ", h.br, h.em("easier to get right.")),
          h.p(
            "Follow the principles, architecture, and checks that help an agent reuse behavior, replace implementations, and preserve the ability to change.",
          ),
          ActionLink(h, { href: "/docs/introduction", label: "Read the introduction" }),
        ),
    ),
  );
