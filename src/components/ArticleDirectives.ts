import { Schema } from "effect";
import type { View } from "effect/ui";
import { Markdown } from "effect/ui/html";
import type { Html } from "effect/ui/html";
import composition from "./Composition.module.css";
import notes from "./Note.module.css";
import diagram from "./CapabilityDiagram.module.css";

const articleDirectives = {
  Anchor: Schema.Struct({ id: Schema.String.check(Schema.isPattern(/^[a-z][a-z0-9-]*$/)) }),
  Audience: Schema.Struct({ label: Schema.String }),
  ScopeNote: Schema.Struct({}),
  ReadingPath: Schema.Struct({ summary: Schema.String }),
  Composition: Schema.Struct({ caption: Schema.String }),
  CapabilityDiagram: Schema.Struct({ caption: Schema.String }),
  CapabilityPart: Schema.Struct({
    part: Schema.Literals([
      "host",
      "host-label",
      "callers",
      "branch",
      "screens",
      "node",
      "operation",
      "legend",
    ]),
  }),
  CapabilityConnector: Schema.Struct({ direct: Schema.optional(Schema.Literal("true")) }),
};

export interface ArticleBlocks {
  readonly definitions: Markdown.IslandDefinitions;
  readonly views: Markdown.Islands<never>;
}

// The parser and renderer must agree on the attributes of every directive.
export const defineArticleBlocks = <
  const Definitions extends ArticleBlocks["definitions"],
  const Views extends {
    readonly [Name in keyof Definitions]: (
      h: Html.H<never>,
      attributes: Definitions[Name]["Type"],
      content: Markdown.InlineContent<never>,
    ) => View.Content<never>;
  },
>(
  definitions: Definitions,
  views: Views & Record<Exclude<keyof Views, keyof Definitions>, never>,
) => ({
  definitions,
  views: Markdown.islandsFor<Definitions, never, Views>(definitions, views),
});

// The source owns captions, visible prose, link lists and diagram elements.
// The views supply semantic elements and layout for those authored blocks.
export const articleBlocks = defineArticleBlocks(articleDirectives, {
  Anchor: (h, { id }) => h.span.id(id),
  Audience: (h, { label }, content) =>
    h.aside
      .class(notes["audience-note"])
      .attr("aria-label", label)
      .children(h.span.class(notes.label).children(label), content),
  ScopeNote: (h, _, content) => h.aside.class(notes["scope-note"]).children(content),
  ReadingPath: (h, { summary }, content) =>
    h.details.class("reading-path").children(h.summary(summary), content),
  Composition: (h, { caption }, content) =>
    h.figure.class(composition.composition).children(h.figcaption(caption), content),
  CapabilityDiagram: (h, { caption }, content) =>
    h.figure.class(diagram.diagram).children(h.figcaption(caption), content),
  CapabilityPart: (h, { part }, content) =>
    h.div.class(diagram[part], part === "operation" ? diagram.node : undefined).children(content),
  CapabilityConnector: (h, { direct }, content) =>
    h.div
      .class(diagram.connector, direct ? diagram.direct : undefined)
      .children(h.span.attr("aria-hidden", "true").children("↓"), content),
});
