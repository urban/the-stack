import { Schema } from "effect";
import type { View } from "effect/ui";
import { Markdown, type Html } from "effect/ui/html";
import composition from "./Composition.module.css";
import notes from "./Note.module.css";
import diagram from "./ReservationComposition.module.css";

export const articleDirectives = {
  Anchor: Schema.Struct({ id: Schema.String.check(Schema.isPattern(/^[a-z][a-z0-9-]*$/)) }),
  Audience: Schema.Struct({ label: Schema.String }),
  ScopeNote: Schema.Struct({}),
  ReadingPath: Schema.Struct({ summary: Schema.String }),
  Composition: Schema.Struct({ caption: Schema.String }),
  ReservationDiagram: Schema.Struct({ caption: Schema.String }),
  ReservationPart: Schema.Struct({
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
  ReservationConnector: Schema.Struct({ direct: Schema.optional(Schema.Literal("true")) }),
} satisfies Markdown.IslandDefinitions;

// The source owns captions, visible prose, link lists and diagram elements.
// The views supply semantic elements and layout for those authored blocks.
type ArticleIslandViews = {
  readonly [Name in keyof typeof articleDirectives]: (
    h: Html.H<never>,
    attributes: (typeof articleDirectives)[Name]["Type"],
    content: Markdown.InlineContent<never>,
  ) => View.Content<never>;
};

const views = {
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
  ReservationDiagram: (h, { caption }, content) =>
    h.figure.class(diagram.diagram).children(h.figcaption(caption), content),
  ReservationPart: (h, { part }, content) =>
    h.div.class(diagram[part], part === "operation" ? diagram.node : undefined).children(content),
  ReservationConnector: (h, { direct }, content) =>
    h.div
      .class(diagram.connector, direct ? diagram.direct : undefined)
      .children(h.span.attr("aria-hidden", "true").children("↓"), content),
} satisfies ArticleIslandViews;

export const articleIslands = Markdown.islandsFor<typeof articleDirectives, never, typeof views>(
  articleDirectives,
  views,
);
