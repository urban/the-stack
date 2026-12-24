import { Data, Effect, Option } from "effect";
import { Markdown, MarkdownParser } from "effect/ui/html";
import GitHubSlugger from "github-slugger";
import { bundledLanguages, codeToTokens } from "shiki";
import type { BundledLanguage } from "shiki";
import type { PageContent } from "../layouts/Page";
import { articleBlocks } from "./ArticleDirectives";
import type { ArticleBlocks } from "./ArticleDirectives";
import type { ArticleHeading } from "./ArticleOutline";

const inlineText = (inlines: ReadonlyArray<Markdown.Inline>): string =>
  inlines
    .map((node) => {
      switch (node._tag) {
        case "Text":
        case "InlineCode":
          return node.value;
        case "Image":
          return node.alt;
        case "HardBreak":
          return " ";
        default:
          return inlineText(node.content);
      }
    })
    .join("");

function* walkBlocks(blocks: ReadonlyArray<Markdown.Block>): Iterable<Markdown.Block> {
  for (const block of blocks) {
    yield block;
    switch (block._tag) {
      case "Blockquote":
      case "Island":
        yield* walkBlocks(block.blocks);
        break;
      case "List":
        for (const item of block.items) {
          yield* walkBlocks(item.blocks);
        }
        break;
      case "CodeBlock":
      case "Heading":
      case "Paragraph":
      case "Table":
      case "ThematicBreak":
        break;
    }
  }
}

const isBundledLanguage = (value: string): value is BundledLanguage =>
  Object.hasOwn(bundledLanguages, value);

class MarkdownError extends Data.TaggedError("MarkdownError")<{
  readonly path: string;
  readonly stage: "source" | "parse" | "highlight";
  readonly cause?: unknown;
}> {
  override get message() {
    return `Markdown ${this.stage} failed for ${this.path}`;
  }
}

export const prepareMarkdownArticle = Effect.fn("prepareMarkdownArticle")(function* (
  source: string | undefined,
  path: string,
  extraBlocks?: () => ArticleBlocks,
) {
  if (source === undefined) {
    return yield* new MarkdownError({ path, stage: "source" });
  }
  const parseError = (cause: unknown) => new MarkdownError({ path, stage: "parse", cause });
  const { parsed, additionalBlocks } = yield* Effect.try({
    try: () => {
      const additionalBlocks = extraBlocks?.();
      const parsed = MarkdownParser.parseMarkdown(source, {
        islands: { ...articleBlocks.definitions, ...additionalBlocks?.definitions },
      });
      return { parsed, additionalBlocks };
    },
    catch: parseError,
  });
  const document = yield* Effect.fromResult(parsed).pipe(Effect.mapError(parseError));

  const slugger = new GitHubSlugger();
  const headings = new Map<Markdown.Heading, ArticleHeading>();
  const blocks = Array.from(walkBlocks(document.blocks));
  for (const block of blocks) {
    if (block._tag !== "Heading") {
      continue;
    }
    const text = inlineText(block.content);
    headings.set(block, { text, depth: block.level, slug: slugger.slug(text) });
  }
  const highlighted = new Map(
    yield* Effect.forEach(
      blocks.filter((block) => block._tag === "CodeBlock"),
      (block) => {
        const language = Option.getOrElse(block.language, () => "");
        return Effect.tryPromise({
          try: () =>
            codeToTokens(block.value, {
              lang: isBundledLanguage(language) ? language : "text",
              theme: "github-dark",
              // The theme's default comment grey has only 3:1 contrast on its background.
              colorReplacements: { "#6a737d": "#a0a9b2" },
            }),
          catch: (cause) => new MarkdownError({ path, stage: "highlight", cause }),
        }).pipe(Effect.map((colors) => [block, colors] as const));
      },
      { concurrency: 4 },
    ),
  );

  const article = ((h) =>
    Markdown.viewBlocks(h, document, {
      islands: { ...articleBlocks.views, ...additionalBlocks?.views },
      views: {
        Heading: (h, block, content) =>
          h.el(`h${block.level}`).attr("id", headings.get(block)?.slug).children(content),
        CodeBlock: (h, block) => {
          const colors = highlighted.get(block);
          return h.pre
            .attrs({ "data-language": Option.getOrUndefined(block.language), tabindex: "0" })
            .style({ backgroundColor: colors?.bg, color: colors?.fg })
            .children(
              h.code(
                colors?.tokens.flatMap((line, index) => [
                  index > 0 ? "\n" : "",
                  ...line.map(({ content, color }) => h.span.style({ color }).children(content)),
                ]) ?? block.value,
              ),
            );
        },
      },
    })) satisfies PageContent;
  return { article, headings: [...headings.values()] };
});
