import { statSync } from "node:fs";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import type { ServerResponse } from "node:http";
import { extname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { callbackify } from "node:util";
import { Schema } from "effect";
import { defineConfig, normalizePath } from "vite";
import type { Connect, EnvironmentModuleNode, Plugin } from "vite";
import { sourceText } from "./src/data/source-text.ts";
import type { renderDevelopmentFile, renderStaticFiles } from "./src/site.ts";

const siteEntry = "/src/site.ts";
const developmentAssetPrefixes = [
  "src/",
  "public/",
  "@vite/",
  "@fs/",
  "@id/",
  "__vite",
  "node_modules/",
];

const decodeSite = Schema.decodeUnknownSync(
  Schema.Struct({
    pendingStandards: Schema.Boolean,
    renderStaticFiles: Schema.declare<typeof renderStaticFiles>(
      (value): value is typeof renderStaticFiles => typeof value === "function",
    ),
    renderDevelopmentFile: Schema.declare<typeof renderDevelopmentFile>(
      (value): value is typeof renderDevelopmentFile => typeof value === "function",
    ),
  }),
);
type ReadPage = (file: string) => Promise<string | undefined>;

const requestPath = (url: string) => {
  let path: string;
  try {
    path = decodeURIComponent(url.split("?")[0]);
  } catch {
    return undefined;
  }
  if (path === "/") {
    return "";
  }
  if (!path.startsWith("/") || /[\\\0]/.test(path)) {
    return undefined;
  }
  const file = path.slice(1);
  if (file.split("/").some((part) => part === "" || part === "." || part === "..")) {
    return undefined;
  }
  return file;
};

const pageFile = (path: string) => {
  if (path === "") {
    return "index.html";
  }
  return extname(path) ? path : `${path}.html`;
};

const pageType = (file: string) => {
  if (file.endsWith(".html")) {
    return "text/html; charset=utf-8";
  }
  if (file.endsWith(".md")) {
    return "text/markdown; charset=utf-8";
  }
  if (file === "llms.txt" || file === "license.txt") {
    return "text/plain; charset=utf-8";
  }
};

const sendPage = (response: ServerResponse, status: number, type: string, body: string) => {
  response.writeHead(status, { "Content-Type": type });
  response.end(body);
};

const servePages =
  (
    mode: "development" | "preview",
    read: ReadPage,
    invalidPath?: Connect.NextHandleFunction,
  ): Connect.NextHandleFunction =>
  (request, response, next) => {
    const path = requestPath(request.url ?? "");
    const file = path === undefined ? undefined : pageFile(path);
    if (mode === "development" && file === "docs.html") {
      response.writeHead(request.method === "GET" ? 301 : 308, {
        Location: "/docs/introduction",
      });
      response.end();
      return;
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return next();
    }
    if (file === undefined) {
      return invalidPath ? invalidPath(request, response, next) : next();
    }
    const type =
      mode === "development" && file === "scripts/copy-markdown.js"
        ? "text/javascript; charset=utf-8"
        : pageType(file);
    if (!type) {
      return next();
    }

    callbackify(read)(file, (error, body) => {
      if (error) {
        return next(error);
      }
      if (body === undefined) {
        return next();
      }
      const status = mode === "development" && file === "404.html" ? 404 : 200;
      sendPage(response, status, type, body);
    });
  };

const serveNotFound =
  (read: ReadPage): Connect.NextHandleFunction =>
  (_request, response, next) => {
    void read("404.html").then(
      (body) => sendPage(response, 404, "text/html; charset=utf-8", body ?? ""),
      next,
    );
  };

const devStyles = (entry: EnvironmentModuleNode | undefined) => {
  const visited = new Set<EnvironmentModuleNode>();
  const styles: Array<string> = [];
  const visit = (module: EnvironmentModuleNode) => {
    if (visited.has(module)) {
      return;
    }
    visited.add(module);
    if (module.url.endsWith(".css")) {
      styles.push(`${module.url}?direct`);
      return;
    }
    for (const dependency of module.importedModules) {
      visit(dependency);
    }
  };
  if (entry) {
    visit(entry);
  }
  return styles;
};

// Vite's default raw loader replaces malformed bytes before Schema sees the source.
const standardsSources = (): Plugin => ({
  name: "the-stack-standards-sources",
  enforce: "pre",
  async load(id) {
    if (this.environment.config.consumer !== "server" || id.startsWith("\0")) {
      return;
    }
    const [file, query] = id.split("?");
    const path = normalizePath(relative(this.environment.config.root, file));
    const raw =
      query === "raw" &&
      (path === "src/pages/llms.txt.ts" ||
        (path.startsWith("src/content/") && path.endsWith(".md")));
    if (!raw && path !== "standards.json") {
      return;
    }
    this.addWatchFile(file);
    const text = sourceText(await readFile(file), path);
    return raw ? `export default ${JSON.stringify(text)}` : text;
  },
});

const staticSite = (): Plugin => ({
  name: "the-stack-static-site",
  generateBundle: {
    order: "post",
    async handler(_options, bundle) {
      const outputs = Object.values(bundle);
      const chunks = outputs.filter((output) => output.type === "chunk");
      const [entry] = chunks;
      const styles = outputs
        .filter((output) => output.type === "asset" && output.fileName.endsWith(".css"))
        .map(({ fileName }) => `/${fileName}`);
      if (chunks.length !== 1 || !entry?.isEntry || styles.length === 0) {
        this.error("Expected one static site renderer and its styles");
      }

      // Run the renderer next to its dependencies, then publish pages and assets only.
      const directory = await mkdtemp(
        join(this.environment.config.root, "node_modules/.vite-site-"),
      );
      try {
        const modulePath = join(directory, "site.mjs");
        await writeFile(modulePath, entry.code);
        const site = decodeSite(await import(pathToFileURL(modulePath).href));
        if (site.pendingStandards && (process.env.CI || process.env.VERCEL)) {
          this.error("Stale standards.json. Stage policy sources and run pnpm standards:sync.");
        }
        for (const file of await site.renderStaticFiles(styles)) {
          this.emitFile({ type: "asset", ...file });
        }
        delete bundle[entry.fileName];
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    },
  },
  configureServer(server) {
    const read: ReadPage = async (file) => {
      const site = decodeSite(await server.ssrLoadModule(siteEntry));
      const entry = await server.environments.ssr.moduleGraph.getModuleByUrl(siteEntry);
      return site.renderDevelopmentFile(file, devStyles(entry));
    };
    const missing = serveNotFound(read);
    const { root, publicDir } = server.config;
    server.middlewares.use(servePages("development", read));
    server.middlewares.use((request, response, next) => {
      const document =
        request.headers["sec-fetch-dest"] === "document" ||
        request.headers.accept?.includes("text/html");
      const url = request.url ?? "";
      if (!document || url.includes("?")) {
        return next();
      }
      const file = requestPath(url);
      if (!file || developmentAssetPrefixes.some((prefix) => file.startsWith(prefix))) {
        return next();
      }

      // Let Vite serve assets while keeping project files outside the site's document routes.
      const projectFile = statSync(join(root, file), { throwIfNoEntry: false });
      if (!projectFile?.isFile()) {
        return next();
      }
      const publicFile = publicDir && statSync(join(publicDir, file), { throwIfNoEntry: false });
      if (publicFile && publicFile.isFile()) {
        return next();
      }
      missing(request, response, next);
    });
    return () => server.middlewares.use(missing);
  },
  async configurePreviewServer(server) {
    const directory = resolve(server.config.root, server.config.build.outDir);
    await access(join(directory, "404.html"));
    const read: ReadPage = async (file) => {
      try {
        return await readFile(join(directory, file), "utf8");
      } catch (error) {
        if (
          typeof error === "object" &&
          error &&
          "code" in error &&
          (error.code === "ENOENT" || error.code === "ENOTDIR")
        ) {
          return undefined;
        }
        throw error;
      }
    };
    const missing = serveNotFound(read);
    server.middlewares.use(servePages("preview", read, missing));
    return () => server.middlewares.use(missing);
  },
});

export default defineConfig({
  appType: "custom",
  server: { port: 4321 },
  preview: { port: 4321 },
  build: {
    ssr: "src/site.ts",
    ssrEmitAssets: true,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
  plugins: [standardsSources(), staticSite()],
});
