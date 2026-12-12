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

  Effect.gen(function* () {
    yield* BrowserHost.mountEffect(
      MarkdownActions,
      { href, clipboardAvailable: typeof navigator.clipboard?.writeText === "function" },
      container,
      { head: false },
    );
    fallback.replaceWith(container);
    return yield* Effect.never;
  }).pipe(
    Effect.provide(Layer.merge(commands, DevTools.layer({ webMcp: false }))),
    Effect.scoped,
    Effect.runFork,
  );
}
