import { DevTools } from "@effect/ui-devtools";
import { Effect, Layer } from "effect";
import { BrowserHost } from "effect/ui/html";
import { browserCopyTransport } from "../components/copy-markdown";
import { ClipboardTransport, CopyArticle, MarkdownActions } from "../components/MarkdownActions";

const fallback = document.querySelector("[data-markdown-actions]");
const href = fallback
  ?.querySelector("button[data-copy-markdown]")
  ?.getAttribute("data-copy-markdown");

if (fallback && href) {
  const container = document.createElement("div");
  const commands = CopyArticle.layer.pipe(
    Layer.provide(Layer.succeed(ClipboardTransport, browserCopyTransport)),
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
