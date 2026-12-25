import { describe, expect, test } from "vitest";
import { load } from "cheerio";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { Effect } from "effect";
import { TechnologySlug, technologyHref } from "../src/data/routes";
import { maxMarkdownBytes } from "../src/components/copy-markdown";
import { readContent } from "../src/data/content";
import { decodeTechnology } from "../src/data/technologies";
import { documentationRedirects } from "../src/data/redirects";
import { files, fileForPath, htmlPages, pages, read } from "./site";

const technologyDirectory = new URL("../src/content/technologies/", import.meta.url);
const technologies = readdirSync(technologyDirectory)
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const source = readFileSync(new URL(name, technologyDirectory), "utf8");
    return {
      slug: TechnologySlug.make(name.slice(0, -3)),
      ...Effect.runSync(readContent(name, source, decodeTechnology)).data,
    };
  });

describe("public static site", () => {
  test("readers can use the entire guide without the example repository", () => {
    const publications = files.filter((path) => /\.(html|md)$/.test(path) || path === "llms.txt");
    const external = publications.filter((path) =>
      /the-stack-mono|The Stack Mono|StackNotes\/|pnpm (?:audit:unused|test:devtools|test:maple)\b/i.test(
        read(path),
      ),
    );
    expect(external).toEqual([]);
  });

  test("the site publishes the project license and preserves the font notices", () => {
    expect(read("license.txt")).toBe(readFileSync("LICENSE", "utf8"));
    for (const family of ["ibm-plex-mono", "inter", "source-serif-4"]) {
      const notice = `fonts/${family}-OFL.txt`;
      expect(read(notice)).toBe(readFileSync(`public/${notice}`, "utf8"));
    }
    for (const { path, $ } of pages) {
      if (path === "404.html") {
        continue;
      }
      expect($('footer a[rel="license"]').attr("href"), path).toBe("/license.txt");
    }
  });

  test("publishes only the shared clipboard JavaScript asset", () => {
    expect(files.filter((path) => /\.[cm]?js(?:\.map)?$/.test(path))).toEqual([
      "scripts/copy-markdown.js",
    ]);
  });

  for (const { path, $ } of pages) {
    test(`${path}: landmarks, metadata, external styles, and only the permitted clipboard script`, () => {
      expect(read(path)).not.toMatch(/\bReact\b|xstate|react-integration/i);
      expect($("h1")).toHaveLength(1);
      expect($("html").attr("lang")).toBe("en");
      expect($("head title")).toHaveLength(1);
      expect($("head title").text()).toMatch(/ — The Stack$/);
      const description = $('head meta[name="description"]');
      expect(description).toHaveLength(1);
      expect(description.attr("content")).toBeTruthy();
      expect($('head meta[property="og:title"]').attr("content")).toBe($("head title").text());
      expect($('head meta[property="og:description"]').attr("content")).toBe(
        description.attr("content"),
      );
      expect($('head meta[property="og:type"]').attr("content")).toBe("website");
      expect($("#main")).toHaveLength(1);
      expect($('a[href="#main"]')).toHaveLength(1);
      const docsLink = $('header nav[aria-label="Main navigation"] a[href="/docs/introduction"]');
      expect(docsLink).toHaveLength(1);
      expect(docsLink.attr("aria-current")).toBe(path.startsWith("docs/") ? "true" : undefined);
      const scripts = $("script")
        .toArray()
        .map((node) => ({
          src: node.attribs.src,
          type: node.attribs.type,
          text: $(node).text(),
        }));
      expect(scripts).toEqual(
        path === "index.html" || path.startsWith("docs/")
          ? [{ src: "/scripts/copy-markdown.js", type: "module", text: "" }]
          : [],
      );
      const prompts = $("button[data-copy-prompt]");
      expect(prompts).toHaveLength(path === "index.html" ? 2 : 0);
      expect(prompts.filter("[hidden]")).toHaveLength(prompts.length);
      const attributes = $("*")
        .toArray()
        .flatMap((node) => ("attribs" in node ? Object.keys(node.attribs) : []));
      expect(attributes.filter((name) => /^on/i.test(name))).toEqual([]);
      expect($("style, body link[rel='stylesheet']")).toHaveLength(0);
      expect($("head link[rel='stylesheet']").length).toBeGreaterThan(0);
    });
  }

  for (const { path, $ } of htmlPages) {
    test(`${path}: internal links and fragments resolve`, () => {
      for (const element of $("[href]").toArray()) {
        const href = $(element).attr("href");
        if (!href || /^(?:https?:|mailto:|tel:)/.test(href)) {
          continue;
        }
        const url = new URL(href, `https://example.test/${path}`);
        const target = fileForPath(url.pathname);
        expect(files, `${path} → ${href}`).toContain(target);
        if (!url.hash) {
          continue;
        }
        const ids = load(read(target))("[id]")
          .map((_, node) => node.attribs.id)
          .get();
        expect(ids, `${path} → ${href}`).toContain(decodeURIComponent(url.hash.slice(1)));
      }
    });
  }

  test("agent overview and navigation share the published page list", () => {
    const overview = read("llms.txt");
    for (const { path, route, $ } of pages.filter(
      ({ path }) => path.startsWith("docs/") && !path.includes("technologies/"),
    )) {
      expect(overview, path).toContain(`](${route}.md)`);
      for (const region of [
        'aside[aria-label="Docs navigation"]',
        'details:has(> summary:contains("Browse docs"))',
      ]) {
        expect($(`${region} a[href="${route}"][aria-current="page"]`), path).toHaveLength(1);
      }
    }
  });

  test("the overview routes specialist decisions to their owners", () => {
    const overview = read("llms.txt");
    const ui = read("docs/references/technologies/effect-ui.md");
    const workflow = read("docs/references/technologies/state-machines.md");
    expect(overview).toContain("](/docs/references/technologies/effect-ui.md)");
    expect(overview).toContain("](/docs/references/technologies/state-machines.md)");
    expect(ui).toMatch(/use Effect UI and Effect UI Kit for frontend work/i);
    expect(workflow).toMatch(/prefer state machines for coordinated backend workflows when/i);
    const advice = overview.split("## Start here")[0];
    expect(advice).not.toMatch(/\b(Story|Scene|Play|Maple|DurableDeferred)\b/i);
    expect(overview).not.toMatch(/\bReact\b|xstate/i);
    expect(overview).not.toMatch(/product-specific providers, UI frameworks/i);
  });

  test("the agent and release guides point to the TypeScript package build standard", () => {
    const path = "docs/references/technologies/typescript";
    const section = "publish-typescript-packages";
    expect(read("llms.txt")).toContain(`](/${path}.md#${section})`);
    expect(read("docs/references/technologies/changesets.md")).toContain(`](/${path}#${section})`);
    const article = load(read(path + ".html"));
    expect(article("article #" + section)).toHaveLength(1);
    for (const text of [article("article").text(), read(path + ".md")]) {
      expect(text).toMatch(/tsc -b.*project references.*ESM.*\.d\.ts/);
      expect(text).toMatch(/TSRS.*tsrs --noEmit --fast/);
    }
    expect(read("docs/references/technologies/tsrs.md")).toContain("tsrs --noEmit --fast");
  });

  test("the agent guide points to the installed Effect source and examples", () => {
    const overview = read("llms.txt");
    expect(overview).toContain("effect.md#check-the-installed-version");
    const reference = read("docs/references/technologies/effect.md");
    const root = new URL(".", import.meta.resolve("effect/package.json"));
    const guidance = readFileSync(new URL("AGENTS.md", root), "utf8");
    const ui = guidance.match(/\]\((\.\/ai-docs\/[\w/-]+\/LLMS\.md)\)/)?.[1];
    if (!ui) {
      throw new Error("Effect's agent guide must link to its packaged UI examples");
    }
    expect(readFileSync(new URL(ui, root), "utf8").trim()).not.toBe("");
    expect(readFileSync(new URL("src/Effect.ts", root), "utf8")).toContain("export ");
    expect(reference).toContain("AGENTS.md");
    const patterns = ".agents/context/repos/effect/LLMS.md";
    expect(reference).toContain(patterns);
    expect(overview).toContain(patterns);
    expect(readFileSync("AGENTS.md", "utf8")).toContain(patterns);
  });

  test("the guide requires retrieval for backend operations", () => {
    expect(read("llms.txt")).toContain(
      "automated-checks.md#require-evidence-for-the-changed-action",
    );
    expect(read("docs/concepts/automated-checks.md")).toContain("Maple Local");
    expect(read("docs/concepts/local-first-application.md")).toContain(
      "retrieve both traces by ID",
    );
  });

  test("the guide scopes DevTools to Effect UI behavior changes", () => {
    const checks = read("docs/concepts/automated-checks.md");
    expect(checks).toContain("Static pages and pure libraries need neither runtime tool");
    expect(checks).toContain("Effect UI DevTools");
    expect(read("docs/concepts/local-first-application.md")).toContain("Effect UI DevTools");
  });

  test("the guide and agent overview follow the same four decisions in order", () => {
    const principles = load(read("docs/concepts/values-and-principles.html"));
    const headings = principles("article h2")
      .map((_, node) => principles(node).text())
      .get();
    expect(headings).toEqual([
      "Define the promise",
      "Identify the owner",
      "Choose the simplest design",
      "Verify the result",
    ]);
    const subheadings = principles("article h3")
      .map((_, node) => principles(node).text())
      .get();
    expect(subheadings).toEqual([
      "Make invalid states difficult to express",
      "Make complexity earn its place",
    ]);
    for (const heading of headings) {
      expect(read("docs/concepts/values-and-principles.md")).toContain(`## ${heading}`);
    }
    for (const heading of subheadings) {
      expect(read("docs/concepts/values-and-principles.md")).toContain(`### ${heading}`);
    }
    for (const page of ["introduction", "concepts/application-composition"]) {
      const article = load(read(`docs/${page}.html`));
      const steps = article("article ol")
        .first()
        .find("li strong")
        .map((_, node) => article(node).text().replace(/\.$/, ""))
        .get();
      expect(steps, page).toEqual(headings);
    }
    const decisions = Array.from(
      read("llms.txt").matchAll(/^\d\. ([^.]+)\./gm),
      (match) => match[1],
    );
    expect(decisions).toEqual(headings);
  });

  test("the editorial test keeps different choices visible for different requirements", () => {
    for (const [page, first, second] of [
      ["application-composition", "plain functions", "named Effect"],
      ["application-composition", "share contracts and tooling", "release independently"],
      ["application-composition", "file helper directly", "same contract across providers"],
      ["effect-ui-integration", "document owns playback", "window or session owns playback"],
      ["automated-checks", "exit status", "crosses boundaries"],
      ["automated-checks", "Partial write", "Duplicate write"],
      ["execution-policies", "permanent flag", "appends an event"],
      ["local-and-distributed", "scratch calculation", "saved annotation"],
      ["local-and-distributed", "open a document offline", "accepted export"],
      ["local-and-distributed", "one authority", "exclusive rights"],
      ["local-and-distributed", "independent contributions", "exclusive decisions"],
    ] as const) {
      const path = `docs/concepts/${page}`;
      for (const version of [read(path + ".md"), load(read(path + ".html"))("article").text()]) {
        expect(version, page).toContain(first);
        expect(version, page).toContain(second);
      }
    }
  });

  test("the guide indexes decisions and keeps implementation details on the linked pages", () => {
    const overview = read("llms.txt");
    expect(overview).toContain("Separate specifications from implementations");
    expect(overview).toContain("what would change your choice");
    expect(overview).toContain(
      "what must survive restart, what works offline and what needs agreement",
    );
    expect(overview).toContain("Break ties with project conventions");
    expect(overview).toContain("smallest set of checks covering distinct risks");
    expect(overview.match(/^\d\. .*\?/gm)).toHaveLength(4);
    expect(overview).toContain("Reconcile before retrying unless replay is safe");
    expect(overview).toContain("assessments and plans read-only");
    expect(overview).toContain("separate migration approval");
    expect(overview).toContain("Never bypass checks");
    expect(overview).not.toMatch(/NoteId|NoteTitle|NoteRevision|StackNotes|Renamed|note_events/);
    for (const [topic, terms] of [
      ["values-and-principles", ["Separate specifications from implementations"]],
      [
        "local-and-distributed",
        [
          "offline",
          "independent contributions",
          "exclusive decisions",
          "lost reply",
          "older supported request",
        ],
      ],
      [
        "application-composition",
        ["verified backup", "test the restore", "daemon", "independently"],
      ],
      [
        "local-first-application",
        ["NoteId", "NoteRevision", "NoteTitle", "Hiking", "Camping", "Renamed"],
      ],
      ["effect-ui-integration", ["Query", "Story", "Scene", "Play", "acknowledged draft"]],
      ["automated-checks", ["Maple Local", "export and retrieval separately"]],
      ["execution-policies", ["retry", "fallback", "deadline"]],
      [
        "agent-workflows",
        ["DurableDeferred", "Effect Cluster", "reviewer", "expiry", "receipt", "rollback"],
      ],
    ] as const) {
      const article = load(read(`docs/concepts/${topic}.html`))("article").text();
      const markdown = read(`docs/concepts/${topic}.md`);
      expect(overview).toContain(`](/docs/concepts/${topic}.md)`);
      for (const term of terms) {
        expect(article).toContain(term);
        expect(markdown).toContain(term);
      }
    }
  });

  test("the decision path leads to the case study as an example", () => {
    const overview = read("llms.txt");
    const concepts = overview.split("## Concepts\n")[1].split("## In practice\n")[0];
    const practice = overview.split("## In practice\n")[1].split("## References\n")[0];
    expect(concepts).toContain(
      "[Local and distributed work](/docs/concepts/local-and-distributed.md)",
    );
    expect(concepts).not.toContain("local-first-application");
    expect(practice).toContain("[Notes case study](/docs/concepts/local-first-application.md)");
    const changelog = read("docs/references/changelog.md");
    expect(changelog).toContain(
      "/docs/concepts/local-first-application#choose-workspaces-from-requirements",
    );
    expect(changelog).not.toContain("#use-the-standard-layout");
    const example = load(read("docs/concepts/local-first-application.html"));
    expect(example("article #use-the-standard-layout")).toHaveLength(1);
    const shared = load(read("docs/concepts/local-and-distributed.html"));
    expect(
      shared('article a[href="/docs/concepts/local-first-application#review-a-lost-reply"]'),
    ).toHaveLength(1);
    expect(read("docs/concepts/local-and-distributed.md")).toContain(
      "A local transaction cannot confirm another service's side effects",
    );
  });

  test("the Notes walkthrough is local and keeps its implementation choices in the example", () => {
    const example = "/docs/concepts/local-first-application";
    const home = load(read("index.html"));
    expect(home('main a[href="/docs/introduction"]').text()).toContain("Read the guide");
    for (const page of ["introduction", "skills", "references/technologies"]) {
      const article = load(read(`docs/${page}.html`));
      expect(article(`article a[href="${example}"]`), page).toHaveLength(1);
      expect(read(`docs/${page}.md`), page).toContain(`](${example})`);
    }
    for (const { path } of pages) {
      if (!path.startsWith("docs/concepts/") || path.endsWith("/local-first-application.html")) {
        continue;
      }
      expect(read(path.replace(/\.html$/, ".md")), path).not.toMatch(
        /StackNotes|note_events|Renamed|packages\/core|tests\/review|pnpm workbench|pnpm test:lint/,
      );
    }
    const notes = load(read("docs/concepts/local-first-application.html"));
    expect(notes("#reference-readiness")).toHaveLength(1);
    expect(notes("#run-the-notes-app")).toHaveLength(1);
    for (const link of notes("article a[href]").toArray()) {
      expect(notes(link).attr("href")).toMatch(/^(?:\/(?!\/)|#)/);
    }
    const markdown = read("docs/concepts/local-first-application.md");
    expect(markdown).not.toMatch(/pnpm |tests\/|scripts\/|StackNotes/);
    expect(markdown).toContain("revision 2. No new event.");
    expect(markdown).toContain("revision 3. One new event.");
  });

  test("Static Markdown diagrams are published", () => {
    const composition = load(read("docs/concepts/application-composition.html"));
    expect(composition("figure figcaption").text().trim()).not.toBe("");
    expect(composition("figure ol > li").length).toBeGreaterThan(0);
    const capability = load(read("docs/concepts/local-first-application.html"));
    expect(capability("figure figcaption").text()).toBe("One notes capability, web and CLI");
    expect(capability("figure").text()).toContain("Requires the storage service contract");
  });

  test("the catalog shows the website's implementation to readers and agents", () => {
    const path = "docs/references/technologies";
    const catalog = load(read(path + ".html"));
    const markdown = read(path + ".md");
    const section = "how-this-site-uses-the-stack";
    expect(read("llms.txt")).toContain(`](/${path}.md#${section})`);
    expect(catalog("article #" + section).text()).toBe("How this site uses The Stack");
    for (const file of ["data/technologies.ts", "data/content.ts", "site.ts"]) {
      const href = "https://github.com/urban/the-stack/blob/main/src/" + file;
      expect(catalog(`article a[href="${href}"]`)).toHaveLength(1);
      expect(markdown).toContain(`](${href})`);
    }
  });

  test("technology frontmatter drives the catalog and reference pages", () => {
    const catalog = load(read("docs/references/technologies.html"));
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
    for (const { slug, name, role, resources } of technologies) {
      expect(catalog(`article dl a[href="${technologyHref(slug)}"]`)).toHaveLength(1);
      const gateway = load(read(fileForPath(technologyHref(slug))));
      expect(gateway("h1").text().trim()).toBe(name);
      expect(gateway('meta[name="description"]').attr("content")).toBe(role);
      for (const anchor of ["principles", "learn", "related"]) {
        expect(gateway(`article #${anchor}`), slug).toHaveLength(1);
      }
      expect(gateway("#learn").text()).toBe("References");
      expect(gateway("article a[href^='/docs/']").length, slug).toBeGreaterThan(1);
      expect(
        gateway("#learn + ul li")
          .map((_, node) => {
            const resource = gateway(node);
            return {
              label: resource.find("a").text().trim(),
              href: resource.find("a").attr("href"),
            };
          })
          .get(),
      ).toEqual(resources);
    }
  });

  test("every docs page has Markdown and exactly one llms.txt entry", () => {
    const overview = read("llms.txt");
    const docs = pages.filter(({ path }) => path.startsWith("docs/"));
    expect(files.filter((path) => path.endsWith(".md")).sort()).toEqual(
      [
        ...docs.map(({ route }) => `${route.slice(1)}.md`),
        ...Object.keys(documentationRedirects).map((route) => `${route.slice(1)}.md`),
      ].sort(),
    );
    for (const { route, $ } of docs) {
      const markdownPath = `${route}.md`;
      expect(overview.split(`](${markdownPath})`), route).toHaveLength(2);
      const markdown = read(markdownPath.slice(1));
      expect($('meta[name="markdown-sha256"]').attr("content"), route).toBe(
        createHash("sha256").update(markdown).digest("hex"),
      );
      expect(Buffer.byteLength(markdown), route).toBeLessThanOrEqual(maxMarkdownBytes);
      expect(markdown, route).toMatch(/^# [^\s]/);
      expect(markdown).toMatch(new RegExp(`^# ${$("h1").text().trim()}\\n`));
      expect(markdown).not.toMatch(/<script|data-markdown-actions|(?:<|::)TechnologyCatalog/);
      // Imports belong in runnable examples. Never leak the site’s own imports into prose.
      const prose = markdown.replaceAll(/^```ts\n[\s\S]*?^```$/gm, "");
      expect(prose).not.toMatch(/import .+ from/);
      expect(markdown).not.toContain("localhost");
      expect(markdown).not.toMatch(/\bReact\b|xstate|react-integration/i);
      expect($(`a[href="${markdownPath}"]`).text()).toContain("View as Markdown");
      expect($(`[data-copy-markdown="${markdownPath}"]`)).toHaveLength(1);
    }
    expect(files).not.toContain("index.md");
    expect(load(read("index.html"))("[data-markdown-actions]")).toHaveLength(0);
  });

  test("retired pages redirect to their canonical owner and retain Markdown access", () => {
    const overview = read("llms.txt");
    for (const [previous, destination] of Object.entries(documentationRedirects)) {
      const canonical = destination.split("#")[0];
      const redirect = load(read(`${previous.slice(1)}.html`));
      expect(redirect('meta[http-equiv="refresh"]').attr("content")).toBe(`0;url=${destination}`);
      expect(redirect('link[rel="canonical"]').attr("href")).toBe(destination);
      expect(redirect("a").attr("href")).toBe(destination);
      expect(read(`${previous.slice(1)}.md`)).toBe(read(`${canonical.slice(1)}.md`));
      expect(overview).not.toContain(`](${previous}.md)`);
    }
  });

  test("Markdown preserves generated components, reference metadata, and code blocks", () => {
    const composition = read("docs/concepts/application-composition.md");
    expect(composition).toContain("From a contract to a verified capability");
    expect(composition).toContain("Define the promise");
    const example = read("docs/concepts/local-first-application.md");
    expect(example).toContain("One notes capability, web and CLI");
    expect(example).toContain("Requires the storage service contract");
    expect(example).toMatch(/```ts\n/);
    expect(example).toContain("const renameNote");
    const catalog = read("docs/references/technologies.md");
    for (const { slug, name, resources } of technologies) {
      expect(catalog).toContain(`[${name}](`);
      const reference = read(`docs/references/technologies/${slug}.md`);
      expect(reference).toContain("## References");
      expect(reference).not.toMatch(/## (Principles it supports|Read further|Related tools)/);
      for (const { label, href } of resources) {
        expect(reference).toContain(`[${label}](`);
        expect(reference).toContain(href);
      }
    }
    const checks = read("docs/concepts/automated-checks.md");
    expect(checks).toContain("](/docs/references/technologies/pnpm#share-one-check)");
    const pnpm = read("docs/references/technologies/pnpm.md");
    expect(pnpm).toMatch(/```json\n/);
    expect(pnpm).toContain('"check": "pnpm run format');
    expect(checks).toContain("| Check | Useful for |");
    expect(checks).toContain("| --- | --- |");
  });
});
