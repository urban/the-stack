import type { Html } from "effect/ui/html";
import styles from "./Eyebrow.module.css";

export const Eyebrow = (
  h: Html.H<never>,
  text: string,
  options: {
    readonly tone?: "muted" | "orange" | "accent" | "inverse";
    readonly size?: "normal" | "small";
    readonly className?: string;
  } = {},
) =>
  h.p
    .class(styles.eyebrow, options.className)
    .attrs({ "data-tone": options.tone ?? "muted", "data-size": options.size ?? "normal" })
    .children(text);
