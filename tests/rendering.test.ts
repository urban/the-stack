import { it } from "@effect/vitest";
import { Effect } from "effect";
import { setImmediate } from "node:timers/promises";
import { prepareMarkdownArticle } from "../src/components/MarkdownArticle";
import { expect, test, vi } from "vitest";
import { docs, technologies } from "../src/data/content";
import { renderDevelopmentFile, renderStaticFiles } from "../src/site";

vi.mock(import("shiki"), async (original) => ({ ...(await original()) }));
const shiki = await import("shiki");

test("HTML, Markdown and redirects share each article render only within one build", async () => {
  using render = vi.spyOn(await import("../src/layouts/Docs"), "renderDocs");
  const files = await renderStaticFiles([]);
  const pages = new Map(files.map(({ fileName, source }) => [fileName, source]));
  const markdown = pages.get("docs/introduction.md");
  expect(markdown).toMatch(/^# Introduction/);
  expect(pages.get("docs/getting-started.md")).toBe(markdown);
  expect(pages.get("docs/introduction.html")).toContain("<h1");
  const paths = render.mock.calls.map(([page]) => page.path);
  expect(paths).toHaveLength(docs.length + technologies.length);
  expect(new Set(paths).size).toBe(paths.length);

  render.mockClear();
  expect(await renderDevelopmentFile("docs/introduction.md", [])).toBe(markdown);
  expect(await renderDevelopmentFile("docs/introduction.md", [])).toBe(markdown);
  expect(render).toHaveBeenCalledTimes(2);
});

it.effect("Markdown failures report the article and failed stage", () =>
  Effect.gen(function* () {
    const missing = yield* Effect.flip(prepareMarkdownArticle(undefined, "/missing"));
    expect(missing).toMatchObject({ _tag: "MarkdownError", path: "/missing", stage: "source" });
    const malformed = yield* Effect.flip(
      prepareMarkdownArticle("An article\n\n<br>", "/malformed"),
    );
    expect(malformed).toMatchObject({
      _tag: "MarkdownError",
      path: "/malformed",
      stage: "parse",
      cause: { _tag: "ParseError", line: 3 },
    });
    const cause = new Error("unavailable grammar");
    using tokenize = vi.spyOn(shiki, "codeToTokens").mockRejectedValueOnce(cause);
    const article = prepareMarkdownArticle("```ts\nconst x = 1;\n```", "/example");
    expect(tokenize).not.toHaveBeenCalled();
    const failed = yield* Effect.flip(article);
    expect(failed).toMatchObject({ path: "/example", stage: "highlight", cause });
  }),
);

it.effect("an article limits concurrent highlighting and visits every code block", () =>
  Effect.gen(function* () {
    const tokenize = shiki.codeToTokens;
    let active = 0;
    let peak = 0;
    using calls = vi.spyOn(shiki, "codeToTokens").mockImplementation(async (source, options) => {
      active++;
      peak = Math.max(active, peak);
      try {
        await setImmediate();
        return await tokenize(source, options);
      } finally {
        active--;
      }
    });
    const blocks = Array.from({ length: 11 }, (_, i) => "```ts\n" + i + "\n```");
    yield* prepareMarkdownArticle(blocks.join("\n\n"), "/many");
    expect(calls).toHaveBeenCalledTimes(blocks.length);
    expect(peak).toBeLessThanOrEqual(4);
    expect(active).toBe(0);
  }),
);
