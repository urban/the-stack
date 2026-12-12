import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import styles from "./Container.module.css";

export const Container = (
  h: Html.H<never>,
  tag: "div" | "section",
  { class: className, ...attributes }: Html.Attributes,
  children: View.Input<never>,
) => h[tag].class(styles.wrap, className).attrs(attributes).children(children);
