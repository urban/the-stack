import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import type { ServerResponse } from "node:http";
import { extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { defineConfig, type Connect, type EnvironmentModuleNode, type Plugin } from "vite";

const siteEntry = "/src/site.ts";

type Site = typeof import("./src/site");
type ReadPage = (file: string) => Promise<string | undefined>;

const pageFile = (url: string) => {
  let path: string;
  try {
    path = decodeURIComponent(url.split("?")[0]);
  } catch {
    return undefined;
  }
  if (path === "/") return "index.html";
  if (!path.startsWith("/") || /[\\\0]/.test(path)) return undefined;
  const file = path.slice(1);
  if (file.split("/").some((part) => part === "" || part === "." || part === ".."))
    return undefined;
  return extname(file) ? file : `${file}.html`;
};

const pageType = (file: string) => {
  if (file.endsWith(".html")) return "text/html; charset=utf-8";
  if (file.endsWith(".md")) return "text/markdown; charset=utf-8";
  if (file === "llms.txt") return "text/plain; charset=utf-8";
};

const sendPage = (response: ServerResponse, status: number, type: string, body: string) => {
  response.writeHead(status, { "Content-Type": type });
  response.end(body);
};

const servePages =
  (read: ReadPage, invalidPath?: Connect.NextHandleFunction): Connect.NextHandleFunction =>
  (request, response, next) => {
    if (request.method !== "GET" && request.method !== "HEAD") return next();
    const file = pageFile(request.url ?? "");
    if (!file) return invalidPath ? invalidPath(request, response, next) : next();
    const type = pageType(file);
    if (!type) return next();

    void read(file).then((body) => {
      if (body === undefined) return next();
      sendPage(response, 200, type, body);
    }, next);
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
    if (visited.has(module)) return;
    visited.add(module);
    if (module.url.endsWith(".css")) {
      styles.push(`${module.url}?direct`);
      return;
    }
    for (const dependency of module.importedModules) visit(dependency);
  };
  if (entry) visit(entry);
  return styles;
};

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
        const site = (await import(pathToFileURL(modulePath).href)) as Site;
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
      const site = (await server.ssrLoadModule(siteEntry)) as Site;
      const entry = await server.environments.ssr.moduleGraph.getModuleByUrl(siteEntry);
      return site.renderDevelopmentFile(file, devStyles(entry));
    };
    server.middlewares.use(servePages(read));
    return () => server.middlewares.use(serveNotFound(read));
  },
  async configurePreviewServer(server) {
    const directory = resolve(server.config.root, server.config.build.outDir);
    const notFound = await readFile(join(directory, "404.html"), "utf8");
    const missing = serveNotFound(() => Promise.resolve(notFound));
    server.middlewares.use(
      servePages(async (file) => {
        try {
          return await readFile(join(directory, file), "utf8");
        } catch (error) {
          if (
            typeof error === "object" &&
            error &&
            "code" in error &&
            (error.code === "ENOENT" || error.code === "ENOTDIR")
          )
            return undefined;
          throw error;
        }
      }, missing),
    );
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
  plugins: [staticSite()],
});
