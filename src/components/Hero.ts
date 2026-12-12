import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Container } from "./Container";
import { Eyebrow } from "./Eyebrow";
import styles from "./Hero.module.css";

export const Hero = (
  h: Html.H<never>,
  options: {
    readonly eyebrow?: string;
    readonly titleId?: string;
    readonly title: View.Input<never>;
    readonly children: View.Input<never>;
  },
) =>
  Container(h, "section", { class: styles["home-hero"], "aria-labelledby": options.titleId }, [
    options.eyebrow ? Eyebrow(h, options.eyebrow, { tone: "orange" }) : undefined,
    h.h1.attr("id", options.titleId).children(options.title),
  ]).children(options.children);
