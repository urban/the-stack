import { expect, test } from "@playwright/test";
import { once } from "node:events";
import { createServer } from "node:http";
import { copyDeadlineMs } from "../src/components/copy-markdown";
import { read } from "./site";

test("the published button closes a stalled HTTP download and retries without copying stale text", async ({
  page,
}) => {
  const article = read("docs/introduction.md");
  let requests = 0;
  let disconnected = false;
  const server = createServer((request, response) => {
    switch (request.url) {
      case "/docs/introduction":
        response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        response.end(read("docs/introduction.html"));
        break;
      case "/scripts/copy-markdown.js":
        response.writeHead(200, { "Content-Type": "text/javascript" });
        response.end(read("scripts/copy-markdown.js"));
        break;
      case "/docs/introduction.md":
        requests++;
        response.writeHead(200, { "Content-Type": "text/markdown", "Cache-Control": "no-store" });
        if (requests === 1) {
          response.once("close", () => {
            disconnected = true;
          });
          // Send the headers and a valid first chunk, then leave the socket open.
          response.write("# Introduction\n");
        } else {
          response.end(requests === 2 ? read("docs/skills.md") : article);
        }
        break;
      default:
        response.writeHead(204);
        response.end();
    }
  });

  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Expected a local HTTP port");
    }
    const origin = `http://127.0.0.1:${address.port}`;
    await page.goto(`${origin}/docs/introduction`);
    const writes = await page.evaluateHandle(() => {
      const values: Array<string> = [];
      Object.defineProperty(navigator.clipboard, "writeText", {
        value: async (text: string) => {
          values.push(text);
        },
      });
      return values;
    });
    const copy = page.getByRole("button", { name: "Copy as Markdown" });
    const status = page.getByRole("status");
    const started = page.waitForResponse(`${origin}/docs/introduction.md`);
    await copy.click();
    expect((await started).status()).toBe(200);
    await expect(copy).toBeDisabled();
    await expect(status).toHaveText("Copying Markdown…");
    await expect(status).toContainText("Could not copy.", { timeout: copyDeadlineMs + 5000 });
    await expect.poll(() => disconnected).toBe(true);
    expect(requests).toBe(1);
    expect(await writes.jsonValue()).toEqual([]);
    await expect(copy).toBeEnabled();
    await expect(page.getByRole("link", { name: "View as Markdown" })).toHaveAttribute(
      "href",
      "/docs/introduction.md",
    );

    await copy.click();
    await expect(status).toContainText("Could not copy.");
    expect(requests).toBe(2);
    expect(await writes.jsonValue()).toEqual([]);

    await copy.click();
    await expect(status).toHaveText("Markdown copied to clipboard.");
    expect(requests).toBe(3);
    expect(await writes.jsonValue()).toEqual([article]);
  } finally {
    server.closeAllConnections();
    await server[Symbol.asyncDispose]();
  }
});
