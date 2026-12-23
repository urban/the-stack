import { load } from "cheerio";
import TurndownService from "turndown";

// Convert the rendered article so diagrams and frontmatter-driven sections
// remain available in Markdown, without duplicating their authoring logic.
export function documentationMarkdown(html: string, pageUrl: URL) {
  const $ = load(html);
  const heading = $("[data-doc-heading]").clone();
  const article = $("main > article").clone();
  if (heading.length !== 1 || article.length !== 1) {
    throw new Error(`Missing documentation content for ${pageUrl.pathname}`);
  }
  const content = $("<div>").append(heading, article);
  content.find("[data-markdown-actions], script, style, [aria-hidden='true']").remove();
  content.find("a[href], img[src]").each((_, node) => {
    const element = $(node);
    const attribute = node.name === "a" ? "href" : "src";
    const href = element.attr(attribute);
    if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) {
      return;
    }
    const url = new URL(href, pageUrl);
    // No production domain is configured. Keep local links rooted at the site
    // instead of publishing the build server's localhost origin.
    element.attr(attribute, `${url.pathname}${url.search}${url.hash}`);
  });
  const converter = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
  });
  converter.addRule("tables", {
    filter: "table",
    replacement: (_, node) => {
      const rows = Array.from(node.querySelectorAll("tr"), (row) =>
        Array.from(row.children, (cell) =>
          converter
            .turndown(cell.innerHTML)
            .trim()
            .replaceAll("|", String.raw`\|`)
            .replaceAll(/\n+/g, "<br>"),
        ),
      );
      const [heading, ...body] = rows;
      if (!heading) {
        return "";
      }
      const separator = heading.map(() => "---");
      return `\n\n${[heading, separator, ...body].map((row) => `| ${row.join(" | ")} |`).join("\n")}\n\n`;
    },
  });
  converter.addRule("code-blocks", {
    filter: "pre",
    replacement: (_, node) => {
      const code = node.querySelector("code");
      const text = (code ?? node).textContent ?? "";
      const language =
        node.getAttribute("data-language") ??
        /language-([\w-]+)/.exec(code?.getAttribute("class") ?? "")?.[1] ??
        "";
      const runs = text.match(/`+/g) ?? [];
      const fence = "`".repeat(Math.max(3, ...runs.map((run) => run.length + 1)));
      return `\n\n${fence}${language}\n${text.replace(/\n$/, "")}\n${fence}\n\n`;
    },
  });
  converter.addRule("definition-terms", {
    filter: "dt",
    replacement: (text) => `\n\n**${text.trim()}**\n\n`,
  });
  converter.addRule("definition-descriptions", {
    filter: "dd",
    replacement: (text) => `\n\n${text.trim()}\n\n`,
  });
  return `${converter.turndown(content.html() ?? "").trim()}\n`;
}
