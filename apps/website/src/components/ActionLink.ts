import type { Html } from "effect/ui/html";
import styles from "./ActionLink.module.css";

export const ActionLink = (
  h: Html.H<never>,
  options: {
    readonly href: string;
    readonly label: string;
    readonly variant?: "button" | "text";
    readonly className?: string;
  },
) =>
  h.a
    .class(styles["action-link"], options.className)
    .attrs({ href: options.href, "data-variant": options.variant ?? "button" })
    .children(`${options.label} `, h.span.attr("aria-hidden", "true").children("→"));
