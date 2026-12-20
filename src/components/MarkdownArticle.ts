import { Option } from "effect";
import { Markdown, MarkdownParser, type Html } from "effect/ui/html";
import GitHubSlugger from "github-slugger";
import { bundledLanguages, codeToTokens, type BundledLanguage } from "shiki";
import { articleDirectives, articleIslands } from "./ArticleDirectives";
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
        for (const item of block.items) yield* walkBlocks(item.blocks);
        break;
    }
  }
}

const isBundledLanguage = (value: string): value is BundledLanguage =>
  Object.hasOwn(bundledLanguages, value);

type ArticleBlocks = {
  readonly definitions: Markdown.IslandDefinitions;
  readonly views: Markdown.Islands<never>;
};

export const prepareMarkdownArticle = async (
  source: string | undefined,
  path: string,
  additionalBlocks?: ArticleBlocks,
) => {
  if (source === undefined) throw new Error(`Missing Markdown body for ${path}`);
  let document: Markdown.Document;
  try {
    document = MarkdownParser.parseMarkdown(source, {
      islands: { ...articleDirectives, ...additionalBlocks?.definitions },
    });
  } catch (cause) {
    throw new Error(`Could not parse documentation Markdown for ${path}`, { cause });
  }

  const slugger = new GitHubSlugger();
  const headings = new Map<Markdown.Heading, ArticleHeading>();
  const blocks = Array.from(walkBlocks(document.blocks));
  for (const block of blocks) {
    if (block._tag !== "Heading") continue;
    const text = inlineText(block.content);
    headings.set(block, { text, depth: block.level, slug: slugger.slug(text) });
  }
  const highlighted = new Map(
    await Promise.all(
      blocks
        .filter((block) => block._tag === "CodeBlock")
        .map(async (block) => {
          const language = Option.getOrElse(block.language, () => "");
          const colors = await codeToTokens(block.value, {
            lang: isBundledLanguage(language) ? language : "text",
            theme: "github-dark",
            // The theme's default comment grey has only 3:1 contrast on its background.
            colorReplacements: { "#6a737d": "#a0a9b2" },
          });
          return [block, colors] as const;
        }),
    ),
  );

  const article = (h: Html.H<never>) =>
    Markdown.viewBlocks(h, document, {
      islands: { ...articleIslands, ...additionalBlocks?.views },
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
    });
  return { article, headings: [...headings.values()] };
};
