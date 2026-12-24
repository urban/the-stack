import { once } from "node:events";
import { createServer as createHttpServer } from "node:http";
import { MarkdownHref } from "./data/routes";
import { browserCopyTransport, copyMarkdown } from "./components/copy-markdown";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer, preview } from "vite";
import { expect, test } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
const local = { host: "127.0.0.1", port: 0 };

const withDevelopment = async (check: (origin: string) => Promise<void>) => {
  const server = await createServer({ root, server: local });
  try {
    await server.listen();
    const origin = server.resolvedUrls?.local[0];
    if (!origin) {
      throw new Error("Development server did not publish a local URL");
    }
    await check(origin);
  } finally {
    await server.close();
  }
};

test("development serves documentation redirects, explicit 404s, and the direct clipboard asset", async () => {
  await withDevelopment(async (origin) => {
    const redirects = [
      ["GET", "/docs", 301],
      ["GET", "/docs.html", 301],
      ["GET", "/docs?source=check", 301],
      ["HEAD", "/docs", 308],
      ["POST", "/docs", 308],
    ] as const;
    for (const [method, path, status] of redirects) {
      const redirect = await fetch(new URL(path, origin), { method, redirect: "manual" });
      expect.soft(redirect.status, `${method} ${path}`).toBe(status);
      expect.soft(redirect.headers.get("location"), `${method} ${path}`).toBe("/docs/introduction");
      await redirect.body?.cancel();
    }

    for (const path of ["/404", "/404.html"]) {
      const response = await fetch(new URL(path, origin));
      expect.soft(response.status, path).toBe(404);
      expect.soft(await response.text(), path).toContain("Page not found — The Stack");
    }

    const clipboard = await fetch(new URL("/scripts/copy-markdown.js", origin));
    expect.soft(clipboard.status).toBe(200);
    expect.soft(clipboard.headers.get("content-type")).toMatch(/^text\/javascript\b/);
    const source = await readFile(
      new URL("../dist/scripts/copy-markdown.js", import.meta.url),
      "utf8",
    );
    expect.soft(await clipboard.text()).toBe(source);

    const home = await fetch(origin);
    expect((await home.text()).match(/<script[^>]*src="[^"]+"/g)).toEqual([
      '<script type="module" src="/scripts/copy-markdown.js"',
    ]);
    const docs = await fetch(new URL("/docs/introduction", origin));
    const html = await docs.text();
    expect(html.match(/<script[^>]*src="[^"]+"/g)).toEqual([
      '<script type="module" src="/src/dev/markdown-actions.ts"',
    ]);
  });
});

test("Effect UI DevTools connects a copy request to the resulting Model changes", async () => {
  await withDevelopment(async (origin) => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(10_000);
      // Observe the real Command without touching the system clipboard.
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {} } });
      });
      await page.goto(new URL("/docs/introduction", origin).href);
      const inspector = page.frameLocator("iframe[data-effect-ui-devtools]");
      const open = inspector.getByRole("button", { name: "Open the Effect UI inspector" });
      await open.waitFor();
      await page.getByRole("button", { name: "Copy as Markdown" }).click();
      await page.getByText("Markdown copied to clipboard.", { exact: true }).waitFor();
      await open.click();
      await inspector.getByRole("button", { name: /^#\d+ docs\/CopyArticle ended$/ }).click();
      const chain = await inspector.getByRole("list", { name: "Causal chain" }).innerText();
      expect(chain).toMatch(/Pressed[\s\S]*Issued docs\/CopyArticle[\s\S]*Result Finished/);

      const model = inspector.getByRole("tabpanel", { name: /^Model/ });
      for (const [message, before, after] of [
        ["Pressed", "idle", "copying"],
        ["Finished", "copying", "copied"],
      ]) {
        await inspector
          .getByRole("button", { name: new RegExp(String.raw`^#\d+ Update ` + message + "$") })
          .click();
        expect(await model.getByRole("deletion").innerText()).toContain(before);
        expect(await model.getByRole("insertion").innerText()).toContain(after);
      }
    } finally {
      await browser.close();
    }
  });
}, 30_000);

test("development document requests respect the public boundary and preserve Vite assets", async () => {
  await withDevelopment(async (origin) => {
    const navigation = { headers: { accept: "text/html", "sec-fetch-dest": "document" } };
    for (const path of ["/package.json", "/dist/docs/introduction.md"]) {
      const projectFile = await fetch(new URL(path, origin), navigation);
      expect.soft(projectFile.status, path).toBe(404);
      expect.soft(projectFile.headers.get("content-type"), path).toMatch(/^text\/html\b/);
      await projectFile.body?.cancel();
    }

    const developmentAssets = [
      ["/favicon.svg", /^image\/svg\+xml\b/],
      ["/fonts/inter-400-normal.ttf", /^font\/ttf\b/],
      ["/src/dev/markdown-actions.ts", /^text\/javascript\b/],
    ] as const;
    for (const [path, contentType] of developmentAssets) {
      const asset = await fetch(new URL(path, origin), navigation);
      expect.soft(asset.status, path).toBe(200);
      expect.soft(asset.headers.get("content-type"), path).toMatch(contentType);
      await asset.body?.cancel();
    }

    const module = await fetch(new URL("/src/dev/markdown-actions.ts", origin), {
      headers: { "sec-fetch-dest": "script" },
    });
    expect.soft(module.status).toBe(200);
    expect.soft(module.headers.get("content-type")).toMatch(/^text\/javascript\b/);
    await module.body?.cancel();

    const styles = await fetch(new URL("/src/styles/global.css?direct", origin), {
      headers: { accept: "text/css,*/*", "sec-fetch-dest": "style" },
    });
    expect.soft(styles.status).toBe(200);
    expect.soft(styles.headers.get("content-type")).toMatch(/^text\/css\b/);
    await styles.body?.cancel();
  });
});

test("a running preview serves the rebuilt 404 document and its stylesheet", async () => {
  const output = await mkdtemp(join(tmpdir(), "the-stack-preview-"));
  const page = join(output, "404.html");
  const oldDocument = '<link rel="stylesheet" href="/old.css"><h1>Page not found</h1>';
  const newDocument = '<link rel="stylesheet" href="/new.css"><h1>Page not found</h1>';
  try {
    await writeFile(page, oldDocument);
    await writeFile(join(output, "old.css"), "body { color: black; }");
    const server = await preview({ root, build: { outDir: output }, preview: local });
    try {
      const origin = server.resolvedUrls?.local[0];
      if (!origin) {
        throw new Error("Preview did not publish a local URL");
      }
      const missingUrl = new URL("/not-a-page", origin);
      const before = await fetch(missingUrl);
      expect(before.status).toBe(404);
      expect(await before.text()).toBe(oldDocument);

      await writeFile(join(output, "new.css"), "body { color: blue; }");
      await writeFile(page, newDocument);
      await rm(join(output, "old.css"));

      const [missing, explicit, styles] = await Promise.all([
        fetch(missingUrl),
        fetch(new URL("/404.html", origin)),
        fetch(new URL("/new.css", origin)),
      ]);
      expect.soft(missing.status).toBe(404);
      expect.soft(await missing.text()).toBe(newDocument);
      expect.soft(explicit.status).toBe(200);
      expect.soft(await explicit.text()).toBe(newDocument);
      expect.soft(styles.status).toBe(200);
      expect(await styles.text()).toBe("body { color: blue; }");
    } finally {
      await server.close();
    }
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});

test("cancelling a pending Markdown read closes a stalled HTTP response without a clipboard write", async () => {
  const closed = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  const server = createHttpServer((_request, response) => {
    response.once("close", () => closed.resolve());
    response.writeHead(200, { "Content-Type": "text/markdown" });
    response.write("# Stalled\n", () => started.resolve());
  });
  const parent = new AbortController();
  const writes: Array<string> = [];
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Expected a local server port");
    }
    const pending = copyMarkdown(
      MarkdownHref.make("/docs/article.md"),
      {
        ...browserCopyTransport("0".repeat(64), `http://127.0.0.1:${address.port}`),
        writeText: async (text) => {
          writes.push(text);
        },
      },
      parent.signal,
    );
    await started.promise;
    parent.abort();
    expect(await pending).toBe("failed");
    await closed.promise;
    expect(writes).toEqual([]);
  } finally {
    parent.abort();
    server.closeAllConnections();
    await server[Symbol.asyncDispose]();
  }
});
