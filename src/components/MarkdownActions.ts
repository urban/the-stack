import { Context, Effect, Schema } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "effect/ui/kit";
import {
  copyMarkdown,
  copyOutcomes,
  copyStates,
  copyStatus,
  initialCopyState,
  updateCopyState,
} from "./copy-markdown";
import type { CopyState, CopyTransport } from "./copy-markdown";
import styles from "./MarkdownActions.module.css";

const Props = Schema.Struct({ href: Schema.String, clipboardAvailable: Schema.Boolean });
const Model = Schema.Literals(copyStates);
export const CopyMessage = UiSchema.TaggedEnum({
  Pressed: {},
  Finished: { state: Schema.Literals(copyOutcomes) },
});

export class ClipboardTransport extends Context.Service<ClipboardTransport, CopyTransport>()(
  "the-stack/ClipboardTransport",
) {}

export class CopyArticle extends Command.Service<CopyArticle>()("docs/CopyArticle", {
  args: { href: Schema.String },
  success: CopyMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const transport = yield* ClipboardTransport;
      return ({ href }) =>
        Effect.promise(() => copyMarkdown(href, transport)).pipe(
          Effect.map((state) => CopyMessage.Finished({ state })),
        );
    }),
  );
}

export const markdownActionsView = <Msg>(
  h: Html.H<Msg>,
  { href, clipboardAvailable }: typeof Props.Type,
  state: CopyState,
  onPress?: Msg,
) =>
  h.div
    .class(styles.actions)
    .attr("data-markdown-actions", "")
    .children(
      h.a
        .attr("href", href)
        .children("View as Markdown ", h.span.attr("aria-hidden", "true").children("↗")),
      Button(h, { onPress, props: { disabled: state === "copying" } })
        .attrs({ "data-copy-markdown": href, hidden: clipboardAvailable ? undefined : "" })
        .children("Copy as Markdown"),
      h.span
        .class(styles.status)
        .attrs({ role: "status", "aria-live": "polite" })
        .children(copyStatus[state]),
    );

export const MarkdownActions = Html.component({
  name: "MarkdownActions",
  props: Props,
  model: Model,
  message: CopyMessage,
}).make({
  init: () => initialCopyState,
  update: ($, message) => {
    const next = updateCopyState($.model, message);
    return message._tag === "Pressed" && next !== $.model
      ? $.set(next).run(CopyArticle.make({ href: $.props.href }))
      : next;
  },
  view: (h, state) => markdownActionsView(h, h.props, state, CopyMessage.Pressed()),
});
