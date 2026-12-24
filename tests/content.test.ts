import { Effect, Schema } from "effect";
import { expect, it, test } from "@effect/vitest";
import { expectTypeOf } from "vitest";
import {
  DocumentId,
  MarkdownHref,
  markdownHref,
  TechnologySlug,
  documentationHref,
  technologyHref,
  publicationRoutes,
} from "../src/data/routes";
import type { CopyArticle } from "../src/components/MarkdownActions";
import { isMarkdownHref } from "../src/components/copy-markdown";
import type { CopyTransport, copyMarkdown } from "../src/components/copy-markdown";
import { agentOverview } from "../src/pages/llms.txt";
import { standardsHistory } from "../src/data/standards";
import { decodeArticle, readContent } from "../src/data/content";
import { decodeTechnology } from "../src/data/technologies";

test("article frontmatter accepts only known sections and safe navigation positions", () => {
  const article = { title: "Start", description: "Welcome", section: "Start here", order: 0 };
  expect(decodeArticle({ ...article, draft: true })).toEqual(article);
  for (const field of ["title", "description"]) {
    for (const text of ["", "   "]) {
      expect(() => decodeArticle({ ...article, [field]: text })).toThrow(Schema.SchemaError);
    }
  }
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
    { role: "   " },
    { resources: [{ ...resource, label: " " }] },
    { catalog: { ...catalog, slugs: ["../other"] } },
    ...["https://", "   ", "docs/intro", "mailto:me@example.test", "https://two words"].map(
      (href) => ({ resources: [{ ...resource, href }] }),
    ),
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

it.effect(
  "the build identifies invalid files and preserves the Markdown after the closing fence",
  () =>
    Effect.gen(function* () {
      const path = "technologies/example.md";
      const body = "# Heading\r\n\r\n---\r\n";
      const source =
        '---\r\nname: Example\r\nrole: Validate inputs\r\nresources: [{label: Documentation, href: "https://example.test"}]\r\n---\r\n' +
        body;
      const read = (input: string) => readContent(path, input, decodeTechnology);
      expect(yield* read(source)).toEqual({ body, data: technology });
      expect((yield* Effect.flip(read(body))).message).toBe(`Missing frontmatter in ${path}`);
      expect((yield* Effect.flip(read("---\nname: [\n---"))).message).toBe(
        `Invalid frontmatter in ${path}`,
      );
      const invalid =
        '---\nname: Example\nrole: Tool\nresources: [{label: Read, href: "https://example.test"}]\ncatalog: {order: -1, slugs: [example], role: Validation}\n---';
      const error = yield* Effect.flip(read(invalid));
      expect(error.message).toBe(`Invalid frontmatter in ${path}`);
      expect(error.cause).toBeInstanceOf(Schema.SchemaError);
    }),
);

it.effect("one source owns each article and its Markdown, including retired paths", () =>
  Effect.gen(function* () {
    const tool = "src/content/technologies/effect.md";
    const article = "src/content/docs/references/technologies/effect.md";
    const routes = yield* publicationRoutes(["src/content/docs/introduction.md", tool]);
    expect(routes.map(({ href }) => href)).toEqual([
      "/docs/introduction",
      "/docs/references/technologies/effect",
    ]);
    for (const paths of [
      [tool, article],
      [article, tool],
    ]) {
      const conflict = yield* Effect.flip(publicationRoutes(paths));
      expect(conflict.message).toContain(article);
      expect(conflict.message).toContain(tool);
    }
    const retired = yield* Effect.flip(publicationRoutes(["src/content/docs/getting-started.md"]));
    expect(retired.message).toContain("redirect");
    const invalid = yield* Effect.flip(publicationRoutes(["src/content/docs/bad name.md"]));
    expect(invalid.message).toContain("bad name.md");
  }),
);

test("article paths, slugs, document IDs and standards revisions stay distinct across callers", () => {
  const doc = DocumentId.make("introduction");
  const slug = TechnologySlug.make("effect");
  const page = documentationHref(doc);
  const reference = technologyHref(slug);
  expectTypeOf(page).not.toExtend<Parameters<typeof technologyHref>[0]>();
  expectTypeOf(reference).not.toExtend<Parameters<typeof documentationHref>[0]>();
  expectTypeOf(slug).not.toExtend<Parameters<typeof documentationHref>[0]>();
  expectTypeOf(doc).not.toExtend<Parameters<typeof technologyHref>[0]>();
  const [revision] = standardsHistory([], { "/docs/intro": "content" });
  const digest = revision.changes["/docs/intro"];
  expectTypeOf<Exclude<typeof digest, "removed">>().not.toExtend<
    Parameters<typeof agentOverview>[1]
  >();
  expect(agentOverview([], revision.id)).toContain(revision.id);
});

test("the copy command and transport accept only Markdown paths", () => {
  const page = documentationHref(DocumentId.make("introduction"));
  const markdown = markdownHref(page);
  expect(markdown).toBe("/docs/introduction.md");
  expectTypeOf<Parameters<typeof CopyArticle.make>[0]["href"]>().toEqualTypeOf<MarkdownHref>();
  expectTypeOf<Parameters<typeof copyMarkdown>[0]>().toEqualTypeOf<MarkdownHref>();
  expectTypeOf<Parameters<CopyTransport["readMarkdown"]>[0]>().toEqualTypeOf<MarkdownHref>();
  expectTypeOf(page).not.toExtend<MarkdownHref>();
  expectTypeOf(markdown).not.toExtend<typeof page>();
  for (const valid of [markdown, markdownHref(technologyHref(TechnologySlug.make("effect")))]) {
    expect(isMarkdownHref(valid)).toBe(true);
    expect(MarkdownHref.make(valid)).toBe(valid);
  }
  for (const invalid of [
    page,
    "/docs/../intro.md",
    "https://example.org/docs/intro.md",
    "/docs/x.md?other",
    "/docs/a.md.md",
    "/docs//x.md",
  ]) {
    expect(isMarkdownHref(invalid)).toBe(false);
    expect(() => Schema.decodeSync(MarkdownHref)(invalid)).toThrow(Schema.SchemaError);
  }
});
