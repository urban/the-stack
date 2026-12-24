import { DevTools } from "@effect/ui-devtools";
import { Effect, Layer, Schema } from "effect";
import { BrowserHost } from "effect/ui/html";
import { MarkdownHref } from "../data/routes";
import { browserCopyTransport, pageMarkdownDigest } from "../components/copy-markdown";
import { ClipboardTransport, CopyArticle, MarkdownActions } from "../components/MarkdownActions";

const fallback = document.querySelector("[data-markdown-actions]");
const href = fallback
  ?.querySelector("button[data-copy-markdown]")
  ?.getAttribute("data-copy-markdown");

const digest = pageMarkdownDigest();
if (fallback && Schema.is(MarkdownHref)(href) && digest) {
  const container = document.createElement("div");
  const commands = CopyArticle.layer.pipe(
    Layer.provide(Layer.succeed(ClipboardTransport, browserCopyTransport(digest))),
  );

  BrowserHost.mount(
    MarkdownActions,
    { href, clipboardAvailable: typeof navigator.clipboard?.writeText === "function" },
    container,
    { head: false },
  ).pipe(
    Layer.provide([commands, DevTools.layer({ webMcp: false })]),
    Layer.tap(() => Effect.sync(() => fallback.replaceWith(container))),
    Layer.launch,
    Effect.runFork,
  );
}
