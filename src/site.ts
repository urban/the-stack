import { createHash } from "node:crypto";
import history from "../standards.json";
import license from "../LICENSE?raw";
import { standardsHistory, standardsMarkdown } from "./data/standards";
import { Data, Effect } from "effect";
import { Home, homeDescription, homeTitle } from "./components/Home";
import { prepareMarkdownArticle } from "./components/MarkdownArticle";
import { technologyCatalogBlocks } from "./components/TechnologyCatalog";
import { prepareTechnologyReference } from "./components/TechnologyReference";
import { docs, technologies } from "./data/content";
import { documentationMarkdown } from "./data/markdown";
import { navigation } from "./data/navigation";
import { documentationRedirects } from "./data/redirects";
import { markdownHref, technologyCatalogHref, technologyCatalogId } from "./data/routes";
import { renderDocs } from "./layouts/Docs";
import { renderPage } from "./layouts/Page";
import { agentOverview } from "./pages/llms.txt";
import { renderNotFound } from "./pages/not-found";
import "./styles/global.css";

const sources = import.meta.glob<string>(["./pages/llms.txt.ts", "./components/copy-markdown.js"], {
  eager: true,
  query: "?raw",
  import: "default",
});

const landing = renderPage(
  {
    title: homeTitle,
    description: homeDescription,
    landing: true,
  },
  Home,
);

const changelog = "/docs/references/changelog";
const standards = standardsHistory(history, {
  ...Object.fromEntries([...docs, ...technologies].map(({ href, source }) => [href, source])),
  "/llms.txt": sources["./pages/llms.txt.ts"],
});
export const pendingStandards = standards.length !== history.length;

const articles = [
  ...docs.map(({ id, href, data, body }) => ({
    href,
    title: data.title,
    description: data.description,
    section: data.section,
    prepare: () =>
      prepareMarkdownArticle(
        href === changelog ? `${body}\n\n${changes}` : body,
        id,
        id === technologyCatalogId ? () => technologyCatalogBlocks(technologies) : undefined,
      ),
    parent: undefined,
  })),
  ...technologies.map((entry) => ({
    href: entry.href,
    title: entry.data.name,
    description: entry.data.role,
    section: "Technology references",
    prepare: () => prepareTechnologyReference(entry),
    parent: technologyCatalogHref,
  })),
];

const titles = new Map<string, string>(articles.map(({ href, title }) => [href, title]));
titles.set("/llms.txt", "Agents guide");
const changes = standardsMarkdown(standards, titles);

const renderDocument = (
  { head, html }: { head: string; html: string },
  styles: ReadonlyArray<string>,
  script?: string,
) =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${head}${
    script ? `<script type="module" src="${script}"></script>` : ""
  }${styles.map((href) => `<link rel="stylesheet" href="${href}">`).join("")}</head>${html}</html>`;

const clipboardPath = "/scripts/copy-markdown.js";

class MissingRedirectDestination extends Data.TaggedError("MissingRedirectDestination")<{
  readonly destination: string;
}> {
  override get message() {
    return `Missing redirect destination: ${this.destination}`;
  }
}

class ArticleError extends Data.TaggedError("ArticleError")<{
  readonly href: string;
  readonly cause: unknown;
}> {
  override get message() {
    return `Could not publish ${this.href}`;
  }
}

// Share each render within one build. Development requests always see fresh content.
const routesFor = (styles: ReadonlyArray<string>, markdownActions: string) =>
  Effect.gen(function* () {
    const routes = new Map<string, Effect.Effect<string, ArticleError | AggregateError>>();
    routes.set(
      "index.html",
      Effect.map(landing, (page) => renderDocument(page, styles, clipboardPath)),
    );
    routes.set(
      "404.html",
      Effect.map(renderNotFound, (page) => renderDocument(page, styles)),
    );
    routes.set(
      "docs.html",
      Effect.succeed(
        '<!doctype html><title>Redirecting to: /docs/introduction</title><meta http-equiv="refresh" content="0;url=/docs/introduction"><meta name="robots" content="noindex"><link rel="canonical" href="/docs/introduction"><body>\t<a href="/docs/introduction">Redirecting from <code>/docs.html</code> to <code>/docs/introduction</code></a></body>',
      ),
    );
    const revision = yield* Effect.fromNullishOr(standards.at(-1));
    routes.set(
      "llms.txt",
      Effect.sync(() => agentOverview(articles, revision.id)),
    );
    routes.set("license.txt", Effect.succeed(license));
    routes.set(
      clipboardPath.slice(1),
      Effect.succeed(
        `${sources["./components/copy-markdown.js"]}\nenhanceMarkdownCopy();\nenhancePromptCopy();\n`,
      ),
    );

    for (const { href, title, description, parent, prepare } of articles) {
      const file = href.slice(1);
      const failed = (cause: unknown) => new ArticleError({ href, cause });
      const page = yield* Effect.cached(
        prepare().pipe(
          Effect.flatMap(({ article, headings }) =>
            renderDocs({ title, description, path: href, parent, headings }, navigation, article),
          ),
          Effect.mapError(failed),
        ),
      );
      const markdown = yield* Effect.cached(
        Effect.flatMap(page, ({ html }) =>
          Effect.try({
            try: () => documentationMarkdown(html, new URL(href, "https://example.test")),
            catch: failed,
          }),
        ),
      );
      routes.set(
        `${file}.html`,
        Effect.gen(function* () {
          const { head, html } = yield* page;
          const digest = createHash("sha256")
            .update(yield* markdown)
            .digest("hex");
          const identity = `<meta name="markdown-sha256" content="${digest}">`;
          return renderDocument({ head: head + identity, html }, styles, markdownActions);
        }),
      );
      routes.set(markdownHref(href).slice(1), markdown);
    }

    for (const [previous, destination] of Object.entries(documentationRedirects)) {
      const canonicalFile = destination.split("#")[0].slice(1);
      const markdown = routes.get(`${canonicalFile}.md`);
      if (!markdown) {
        return yield* new MissingRedirectDestination({ destination });
      }
      routes.set(
        `${previous.slice(1)}.html`,
        Effect.succeed(
          `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>Moved — The Stack</title><meta http-equiv="refresh" content="0;url=${destination}"><meta name="robots" content="noindex"><link rel="canonical" href="${destination}"></head><body><a href="${destination}">Continue to the current documentation</a></body></html>`,
        ),
      );
      routes.set(`${previous.slice(1)}.md`, markdown);
    }
    return routes;
  });

export const renderStaticFiles = (styles: ReadonlyArray<string>) =>
  routesFor(styles, clipboardPath).pipe(
    Effect.flatMap((routes) =>
      Effect.forEach(routes, ([fileName, render]) =>
        Effect.map(render, (source) => ({ fileName, source })),
      ),
    ),
    Effect.runPromise,
  );

export const renderDevelopmentFile = (file: string, styles: ReadonlyArray<string>) =>
  routesFor(styles, "/src/dev/markdown-actions.ts").pipe(
    Effect.flatMap((routes) => routes.get(file) ?? Effect.undefined),
    Effect.runPromise,
  );
