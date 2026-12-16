import history from "../standards.json";
import license from "../LICENSE?raw";
import overviewSource from "./pages/llms.txt.ts?raw";
import { standardsHistory, standardsMarkdown } from "./data/standards";
import { Effect } from "effect";
import clipboardSource from "./components/copy-markdown.js?raw";
import { Home, homeTitle } from "./components/Home";
import { prepareMarkdownArticle } from "./components/MarkdownArticle";
import { technologyCatalogBlocks } from "./components/TechnologyCatalog";
import { prepareTechnologyReference } from "./components/TechnologyReference";
import { docs, documentationHref, technologies } from "./data/content";
import { documentationMarkdown } from "./data/markdown";
import { navigation } from "./data/navigation";
import { documentationRedirects } from "./data/redirects";
import { technologyCatalogHref, technologyCatalogId, technologyHref } from "./data/technologies";
import { renderDocs } from "./layouts/Docs";
import { renderPage } from "./layouts/Page";
import { agentOverview } from "./pages/llms.txt";
import { renderNotFound } from "./pages/not-found";
import "./styles/global.css";

const landing = () =>
  renderPage(
    {
      title: homeTitle,
      description:
        "An architecture guide for local-first TypeScript apps built with Effect and coding agents. Compose independent parts, model valid states, and verify changes quickly.",
      landing: true,
    },
    Home,
  );

const changelog = "/docs/references/changelog";
const standards = standardsHistory(history, {
  ...Object.fromEntries(docs.map(({ id, source }) => [documentationHref(id), source])),
  ...Object.fromEntries(technologies.map(({ id, source }) => [technologyHref(id), source])),
  "/llms.txt": overviewSource,
});
export const pendingStandards = standards.length !== history.length;

const articles = [
  ...docs.map(({ id, data, body }) => ({
    href: documentationHref(id),
    title: data.title,
    description: data.description,
    section: data.section,
    prepare: () =>
      prepareMarkdownArticle(
        documentationHref(id) === changelog ? `${body}\n\n${changes}` : body,
        id,
        id === technologyCatalogId ? technologyCatalogBlocks(technologies) : undefined,
      ),
    parent: undefined,
  })),
  ...technologies.map((entry) => ({
    href: technologyHref(entry.id),
    title: entry.data.name,
    description: entry.data.role,
    section: "Technology references",
    prepare: () => prepareTechnologyReference(entry, technologies),
    parent: technologyCatalogHref,
  })),
];

const titles = new Map(articles.map(({ href, title }) => [href, title]));
titles.set("/llms.txt", "Agents guide");
const changes = standardsMarkdown(standards, titles);

type SiteAssets = {
  readonly styles: ReadonlyArray<string>;
  readonly markdownActions: string;
};

const renderDocument = (
  { head, html }: { head: string; html: string },
  styles: ReadonlyArray<string>,
  script?: string,
) =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${head}${
    script ? `<script type="module" src="${script}"></script>` : ""
  }${styles.map((href) => `<link rel="stylesheet" href="${href}">`).join("")}</head>${html}</html>`;

const fileRoutes = new Map<string, (assets: SiteAssets) => string | Promise<string>>();
fileRoutes.set("index.html", async ({ styles }) =>
  renderDocument(await Effect.runPromise(landing()), styles),
);
fileRoutes.set("404.html", async ({ styles }) =>
  renderDocument(await Effect.runPromise(renderNotFound()), styles),
);
fileRoutes.set(
  "docs.html",
  () =>
    '<!doctype html><title>Redirecting to: /docs/introduction</title><meta http-equiv="refresh" content="0;url=/docs/introduction"><meta name="robots" content="noindex"><link rel="canonical" href="/docs/introduction"><body>\t<a href="/docs/introduction">Redirecting from <code>/docs.html</code> to <code>/docs/introduction</code></a></body>',
);
fileRoutes.set("llms.txt", () => agentOverview(articles, standards.at(-1)?.id));
fileRoutes.set("license.txt", () => license);

for (const { href, title, description, parent, prepare } of articles) {
  const file = href.slice(1);
  const renderArticle = async () => {
    const { article, headings } = await prepare();
    return Effect.runPromise(
      renderDocs({ title, description, path: href, parent, headings }, navigation, article),
    );
  };
  fileRoutes.set(`${file}.html`, async ({ styles, markdownActions }) =>
    renderDocument(await renderArticle(), styles, markdownActions),
  );
  fileRoutes.set(`${file}.md`, async () =>
    documentationMarkdown((await renderArticle()).html, new URL(href, "https://example.test")),
  );
}

const clipboardPath = "/scripts/copy-markdown.js";

for (const [previous, destination] of Object.entries(documentationRedirects)) {
  const canonicalFile = destination.split("#")[0].slice(1);
  const renderMarkdown = fileRoutes.get(`${canonicalFile}.md`);
  if (!renderMarkdown) throw new Error(`Missing redirect destination: ${destination}`);
  fileRoutes.set(
    `${previous.slice(1)}.html`,
    () =>
      `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Moved — The Stack</title><meta http-equiv="refresh" content="0;url=${destination}"><meta name="robots" content="noindex"><link rel="canonical" href="${destination}"></head><body><a href="${destination}">Continue to the current documentation</a></body></html>`,
  );
  fileRoutes.set(`${previous.slice(1)}.md`, renderMarkdown);
}

fileRoutes.set(clipboardPath.slice(1), () => `${clipboardSource}\nenhanceMarkdownCopy();\n`);

export const renderStaticFiles = (styles: ReadonlyArray<string>) =>
  Promise.all(
    Array.from(fileRoutes, async ([fileName, render]) => ({
      fileName,
      source: await render({ styles, markdownActions: clipboardPath }),
    })),
  );

export const renderDevelopmentFile = (file: string, styles: ReadonlyArray<string>) =>
  fileRoutes.get(file)?.({ styles, markdownActions: "/src/dev/markdown-actions.ts" });
