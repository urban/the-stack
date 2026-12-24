import { expect, it, layer } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { Component } from "effect/ui";
import { HtmlLocator, HtmlPlay, HtmlScene } from "effect/ui/html/testing";
import { Story, TestHost } from "effect/ui/testing";
import { ClipboardTransport, CopyArticle, CopyMessage, MarkdownActions } from "./MarkdownActions";
import { MarkdownHref } from "../data/routes";

const href = MarkdownHref.make("/docs/introduction.md");
const props = { href, clipboardAvailable: true };
const copy = HtmlLocator.role("button", { name: "Copy as Markdown" });
const status = HtmlLocator.role("status");
const manualCopy = HtmlLocator.role("link", { name: "View as Markdown" });

it.effect("Story allows retry and never starts a second copy while one is pending", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(MarkdownActions, props);
    story.send(CopyMessage.Pressed()).expectExact(CopyArticle.make({ href }));
    expect(story.model).toBe("copying");
    story.keepPending(CopyArticle).send(CopyMessage.Pressed());
    expect(story.pending).toHaveLength(1);
    story.resolve(CopyArticle, CopyMessage.Finished({ state: "failed" }));
    expect(story.model).toBe("failed");
    story.send(CopyMessage.Pressed()).expectExact(CopyArticle.make({ href }));
    story.resolve(CopyArticle, CopyMessage.Finished({ state: "copied" }));
    expect(story.model).toBe("copied");
  }),
);

it.effect("Scene keeps manual Markdown available and announces progress and failure", () =>
  Effect.gen(function* () {
    const scene = yield* HtmlScene.make(MarkdownActions, props);
    scene.expect(manualCopy).toHaveAttribute("href", href);
    scene.click(copy).expectExact(CopyArticle.make({ href }));
    scene.expect(copy).toBeDisabled();
    scene.expect(status).toHaveText("Copying Markdown…");
    scene.resolve(CopyArticle, CopyMessage.Finished({ state: "failed" }));
    scene.expect(copy).toBeDisabled(false);
    scene.expect(manualCopy).toHaveAttribute("href", href);
    scene
      .expect(status)
      .toHaveText("Could not copy. Use View as Markdown to copy the text manually.");
  }),
);

layer(TestHost.layer(), { buildPerTest: true })((it) => {
  it.effect("Play reports a denied write and retries the real copy operation", () => {
    const markdown = "# Introduction\n\nA principled way to build composable applications.\n";
    let permitClipboard = false;
    const copied: Array<string> = [];
    const transport = Layer.succeed(ClipboardTransport, {
      readMarkdown: async (requested) => {
        expect(requested).toBe(href);
        return markdown;
      },
      writeText: async (text) => {
        if (!permitClipboard) {
          throw new Error("Clipboard permission denied");
        }
        copied.push(text);
      },
    });
    const actions = MarkdownActions.pipe(
      Component.provide(CopyArticle.layer.pipe(Layer.provide(transport))),
    );

    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(actions, props);
      yield* play.click(copy);
      yield* play
        .expect(status)
        .toHaveText("Could not copy. Use View as Markdown to copy the text manually.");
      expect(copied).toEqual([]);

      permitClipboard = true;
      yield* play.click(copy);
      yield* play.expect(status).toHaveText("Markdown copied to clipboard.");
      expect(copied).toEqual([markdown]);
    });
  });
});
