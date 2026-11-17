import { describe, expect, test } from "vitest";
import { load } from "cheerio";
import { readdirSync, readFileSync } from "node:fs";
import { parse } from "yaml";
import { technologySchema, technologyHref } from "../apps/website/src/data/technologies";
import { files, htmlPages, pages, read } from "./site";

const technologyDirectory = new URL("../apps/website/src/content/technologies/", import.meta.url);
const technologies = readdirSync(technologyDirectory)
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const source = readFileSync(new URL(name, technologyDirectory), "utf8");
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
    if (!frontmatter) throw new Error(`Missing technology frontmatter: ${name}`);
    return { slug: name.slice(0, -3), ...technologySchema.parse(parse(frontmatter[1])) };
  });

describe("public static site", () => {
  for (const { path, $ } of pages) {
    test(`${path}: landmarks, metadata, external styles, and no client scripts`, () => {
      expect($("h1")).toHaveLength(1);
      expect($("html").attr("lang")).toBe("en");
      expect($('meta[name="description"]')).toHaveLength(1);
      expect($("#main")).toHaveLength(1);
      expect($('a[href="#main"]')).toHaveLength(1);
      expect($("script")).toHaveLength(0);
      expect($("style, body link[rel='stylesheet']")).toHaveLength(0);
      expect($("head link[rel='stylesheet']").length).toBeGreaterThan(0);
    });
  }

  for (const { path, $ } of htmlPages) {
    test(`${path}: internal links and fragments resolve`, () => {
      for (const element of $("[href]").toArray()) {
        const href = $(element).attr("href")!;
        if (!href || /^(?:https?:|mailto:|tel:)/.test(href)) continue;
        const url = new URL(href, `https://example.test/${path}`);
        const target =
          decodeURIComponent(url.pathname).replace(/^\//, "") +
          (url.pathname.endsWith("/") ? "index.html" : "");
        expect(files, `${path} → ${href}`).toContain(target);
        if (url.hash) {
          const ids = load(read(target))("[id]")
            .map((_, node) => node.attribs.id)
            .get();
          expect(ids, `${path} → ${href}`).toContain(decodeURIComponent(url.hash.slice(1)));
        }
      }
    });
  }

  test("agent overview and navigation share the published page list", () => {
    const overview = read("llms.txt");
    for (const { path, route, $ } of pages.filter(
      ({ path }) => path.startsWith("docs/") && !path.includes("technologies/"),
    )) {
      expect(overview, path).toContain(`](${route})`);
      for (const region of [
        'aside[aria-label="Docs navigation"]',
        'details:has(> summary:contains("Browse docs"))',
      ]) {
        expect($(`${region} a[href="${route}"][aria-current="page"]`), path).toHaveLength(1);
      }
    }
  });

  test("MDX content is published", () => {
    const composition = load(read("docs/concepts/application-composition/index.html"));
    expect(composition("figure figcaption").text().trim()).not.toBe("");
    expect(composition("figure ol > li").length).toBeGreaterThan(0);
  });

  test("technology frontmatter drives the catalog and reference pages", () => {
    const catalog = load(read("docs/references/technologies/index.html"));
    const groups = technologies
      .flatMap(({ catalog: group }) => (group ? [group] : []))
      .sort((a, b) => a.order - b.order);
    expect(groups.flatMap(({ slugs }) => slugs).sort()).toEqual(
      technologies.map(({ slug }) => slug).sort(),
    );
    expect(new Set(groups.map(({ order }) => order)).size).toBe(groups.length);
    const renderedGroups = catalog("article dl > div").toArray();
    expect(renderedGroups).toHaveLength(groups.length);
    for (const [index, group] of groups.entries()) {
      const rendered = catalog(renderedGroups[index]);
      expect(
        rendered
          .find("a")
          .map((_, node) => catalog(node).attr("href"))
          .get(),
      ).toEqual(group.slugs.map(technologyHref));
      expect(rendered.find("dd").text().trim()).toBe(group.role);
    }
    for (const { slug, name, role, principles: mappings, resources, related } of technologies) {
      expect(catalog(`article dl a[href="${technologyHref(slug)}"]`)).toHaveLength(1);
      const gateway = load(read(`${technologyHref(slug).slice(1)}index.html`));
      expect(gateway("h1").text().trim()).toBe(name);
      expect(gateway('meta[name="description"]').attr("content")).toBe(role);
      for (const { id, reason } of mappings) {
        expect(
          gateway(`a[href="/docs/concepts/values-and-principles/#${id}"]`).length,
        ).toBeGreaterThan(0);
        expect(gateway("#principles + ul").text()).toContain(reason);
      }
      expect(
        gateway("#learn + p + ul li")
          .map((_, node) => {
            const resource = gateway(node);
            return {
              label: resource.find("a").text().trim(),
              href: resource.find("a").attr("href"),
              description: resource.find("p").text().trim(),
            };
          })
          .get(),
      ).toEqual(resources);
      expect(
        gateway("#related + ul a")
          .map((_, node) => gateway(node).attr("href"))
          .get(),
      ).toEqual(related.map(technologyHref));
    }
  });
});
