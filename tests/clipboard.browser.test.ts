import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import article from "../dist/docs/introduction.md?raw";
import skills from "../dist/docs/skills.md?raw";
import introduction from "../dist/docs/introduction.html?raw";
import {
  browserCopyTransport,
  isMarkdownHref,
  enhanceMarkdownCopy,
  copyMarkdown,
  copyDeadlineMs,
  maxMarkdownBytes,
  initialCopyState,
  updateCopyState,
  copyDisabled,
} from "../src/components/copy-markdown";

const published = new DOMParser().parseFromString(introduction, "text/html");
const href =
  published.querySelector("button[data-copy-markdown]")?.getAttribute("data-copy-markdown") ?? null;
if (!isMarkdownHref(href)) {
  throw new Error("Missing published Markdown path");
}
const headers = { "content-type": "text/markdown; charset=utf-8" };
const encoder = new TextEncoder();
const writeText = vi.fn<(text: string) => Promise<void>>(async () => {});
const transportFor = async (text: string) => {
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return { ...browserCopyTransport(new Uint8Array(hash).toHex()), writeText };
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  writeText.mockReset();
});

test("preserves a Markdown article across UTF-8 chunk boundaries", async () => {
  const text = "# Guide 🎧\n\nA page.\n";
  const transport = await transportFor(text);
  const bytes = encoder.encode(text);
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, 9));
      controller.enqueue(bytes.slice(9));
      controller.close();
    },
  });
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(stream, { headers }));
  expect(await copyMarkdown(href, transport)).toBe("copied");
  expect(writeText).toHaveBeenCalledExactlyOnceWith(text);
  expect(stream.locked).toBe(false);
});

test("a successful status alone never permits a clipboard write", async () => {
  const fetch = vi.spyOn(globalThis, "fetch");
  for (const response of [
    new Response(null, { status: 204 }),
    new Response("", { headers }),
    new Response("# Login", { headers: { "content-type": "text/html" } }),
    new Response("<html>Login</html>", { headers }),
    new Response("# Partial", { status: 206, headers }),
    new Response(new Uint8Array([35, 32, 255]), { headers }),
    new Response("# Too large", {
      headers: { ...headers, "content-length": String(maxMarkdownBytes + 1) },
    }),
  ]) {
    // Match the digest so a separate identity failure cannot mask any of these checks.
    const transport = await transportFor(await response.clone().text());
    fetch.mockResolvedValueOnce(response);
    expect(await copyMarkdown(href, transport)).toBe("failed");
    expect(response.body?.locked).toBeFalsy();
  }
  expect(writeText).not.toHaveBeenCalled();
});

test("enforces the actual streamed size even when content length is missing", async () => {
  const transport = await transportFor("# Intro");
  const cancel = vi.fn<() => void>();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode("# Intro"));
      controller.enqueue(new Uint8Array(maxMarkdownBytes));
    },
    cancel,
  });
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(stream, { headers }));
  expect(await copyMarkdown(href, transport)).toBe("failed");
  expect(cancel).toHaveBeenCalledOnce();
  expect(stream.locked).toBe(false);
  expect(writeText).not.toHaveBeenCalled();
});

test("the deadline covers a stalled body and a fresh attempt can succeed", async () => {
  const transport = await transportFor("# Retry");
  vi.useFakeTimers();
  const cancel = vi.fn<() => void>();
  const stream = new ReadableStream({ cancel });
  const fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response(stream, { headers }))
    .mockResolvedValueOnce(new Response("# Retry", { headers }));
  const pending = copyMarkdown(href, transport);
  await vi.advanceTimersByTimeAsync(copyDeadlineMs);
  expect(await pending).toBe("failed");
  expect(fetch.mock.calls[0][1]?.signal?.aborted).toBe(true);
  expect(cancel).toHaveBeenCalledOnce();
  expect(stream.locked).toBe(false);
  expect(writeText).not.toHaveBeenCalled();
  expect(await copyMarkdown(href, transport)).toBe("copied");
  expect(writeText).toHaveBeenCalledExactlyOnceWith("# Retry");
});

test("cancelling the host prevents a late read from writing", async () => {
  const parent = new AbortController();
  const read = Promise.withResolvers<string>();
  const pending = copyMarkdown(
    href,
    { writeText, readMarkdown: () => read.promise },
    parent.signal,
  );
  parent.abort();
  expect(await pending).toBe("failed");
  read.resolve("# Late");
  await read.promise;
  expect(writeText).not.toHaveBeenCalled();
});

test("a timed-out write is uncertain and cannot be issued twice", async () => {
  vi.useFakeTimers();
  const write = Promise.withResolvers<void>();
  writeText.mockReturnValueOnce(write.promise);
  const pending = copyMarkdown(href, { writeText, readMarkdown: async () => "# Intro" });
  await vi.advanceTimersByTimeAsync(copyDeadlineMs);
  const state = await pending;
  expect(state).toBe("unconfirmed");
  const running = updateCopyState(initialCopyState, { _tag: "Pressed" });
  const finished = updateCopyState(running.state, { _tag: "Finished", state });
  expect(copyDisabled(finished.state)).toBe(true);
  expect(updateCopyState(finished.state, { _tag: "Pressed" }).run).toBe(false);
  write.resolve();
  expect(writeText).toHaveBeenCalledOnce();
});

test("the published control rejects HTML, a wrong article and a stale revision before a successful retry", async ({
  onTestFinished,
}) => {
  const actions = published.querySelector("[data-markdown-actions]");
  const digest = published.querySelector('meta[name="markdown-sha256"]');
  if (!actions || !digest) {
    throw new Error("Missing published controls");
  }
  document.head.append(digest);
  onTestFinished(() => digest.remove());
  document.body.append(actions);
  onTestFinished(() => actions.remove());
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
  const fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      new Response("<html>Maintenance</html>", { headers: { "content-type": "text/html" } }),
    )
    .mockResolvedValueOnce(new Response(skills, { headers }))
    .mockResolvedValueOnce(new Response(article + "A different revision.", { headers }))
    .mockResolvedValueOnce(new Response(article, { headers }));
  enhanceMarkdownCopy();
  const button = page.getByRole("button", { name: "Copy as Markdown" });
  for (const mismatch of ["HTML", "wrong article", "same heading, different revision"]) {
    await button.click();
    await expect
      .element(page.getByRole("status"))
      .toHaveTextContent("Could not copy. Use View as Markdown to copy the text manually.");
    await expect
      .element(page.getByRole("link", { name: "View as Markdown" }))
      .toHaveAttribute("href", "/docs/introduction.md");
    expect(write, mismatch).not.toHaveBeenCalled();
  }
  await button.click();
  await expect.element(page.getByRole("status")).toHaveTextContent("Markdown copied to clipboard.");
  expect(write).toHaveBeenCalledExactlyOnceWith(article);
  expect(fetch).toHaveBeenCalledTimes(4);
});
