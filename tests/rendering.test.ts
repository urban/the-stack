import { expect, test, vi } from "vitest";
import { docs, technologies } from "../src/data/content";
import { renderDevelopmentFile, renderStaticFiles } from "../src/site";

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
