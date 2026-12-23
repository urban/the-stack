import { Schema } from "effect";
import { expect, test } from "vitest";
import { decodeArticle, readContent } from "../src/data/content";
import { decodeTechnology } from "../src/data/technologies";

test("article frontmatter accepts only known sections and safe navigation positions", () => {
  const article = { title: "Start", description: "Welcome", section: "Start here", order: 0 };
  expect(decodeArticle({ ...article, draft: true })).toEqual(article);
  expect(() => decodeArticle({ ...article, section: "Other" })).toThrow(Schema.SchemaError);
  for (const order of [-1, 0.5, "2", Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => decodeArticle({ ...article, order })).toThrow(Schema.SchemaError);
  }
});

const resource = { label: "Documentation", href: "https://example.test" };
const technology = { name: "Example", role: "Validate inputs", resources: [resource] };
const catalog = { order: 0, role: "Validation", slugs: ["example"] };

test("technologies require a resource and may join one catalog group", () => {
  expect(decodeTechnology(technology)).toEqual(technology);
  const entry = { ...technology, catalog, target: "v1" };
  expect(decodeTechnology(entry)).toEqual(entry);
  expect(decodeTechnology({ ...entry, catalog: { ...catalog, draft: true } })).toEqual(entry);
  for (const invalid of [
    { target: "" },
    { unknown: true },
    { resources: [] },
    { resources: [{ ...resource, href: "" }] },
    { resources: [{ ...resource, extra: true }] },
    { catalog: { ...catalog, slugs: [] } },
    { catalog: { ...catalog, slugs: [""] } },
    { catalog: { ...catalog, order: -1 } },
  ]) {
    expect(() => decodeTechnology({ ...entry, ...invalid })).toThrow(Schema.SchemaError);
  }
});

test("the build identifies invalid files and preserves the Markdown after the closing fence", () => {
  const path = "technologies/example.md";
  const body = "# Heading\r\n\r\n---\r\n";
  const source = `---\r\n${JSON.stringify(technology)}\r\n---\r\n${body}`;
  expect(readContent(path, source, decodeTechnology)).toEqual({ body, data: technology });
  expect(() => readContent(path, body, decodeTechnology)).toThrow(`Missing frontmatter in ${path}`);
  expect(() => readContent(path, "---\nname: [\n---", decodeTechnology)).toThrow(
    `Invalid frontmatter in ${path}`,
  );
  const invalid = { ...technology, catalog: { ...catalog, order: -1 } };
  const cause: unknown = expect.any(Schema.SchemaError);
  expect(() => readContent(path, `---\n${JSON.stringify(invalid)}\n---`, decodeTechnology)).toThrow(
    expect.objectContaining({
      message: `Invalid frontmatter in ${path}`,
      cause,
    }),
  );
});
