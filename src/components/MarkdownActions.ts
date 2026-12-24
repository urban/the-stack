import { Context, Effect, Schema } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "effect/ui/kit";
import { MarkdownHref } from "../data/routes";
import {
  copyDisabled,
  copyMarkdown,
  copyOutcomes,
  copyStates,
  copyStatus,
  initialCopyState,
  updateCopyState,
} from "./copy-markdown";
import type { CopyState, CopyTransport } from "./copy-markdown";
import styles from "./MarkdownActions.module.css";

const Props = Schema.Struct({ href: MarkdownHref, clipboardAvailable: Schema.Boolean });
const Model = Schema.Literals(copyStates);
export const CopyMessage = UiSchema.TaggedEnum({
  Pressed: {},
  Finished: { state: Schema.Literals(copyOutcomes) },
});

export class ClipboardTransport extends Context.Service<ClipboardTransport, CopyTransport>()(
  "the-stack/ClipboardTransport",
) {}

export class CopyArticle extends Command.Service<CopyArticle>()("docs/CopyArticle", {
  args: { href: MarkdownHref },
  success: CopyMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const transport = yield* ClipboardTransport;
      return ({ href }) =>
        Effect.promise((signal) => copyMarkdown(href, transport, signal)).pipe(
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
      Button(h, { onPress, props: { disabled: copyDisabled(state) } })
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
    return next.run ? $.set(next.state).run(CopyArticle.make({ href: $.props.href })) : next.state;
  },
  view: (h, state) => markdownActionsView(h, h.props, state, CopyMessage.Pressed()),
});
