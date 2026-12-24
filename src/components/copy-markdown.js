// @ts-check

export const copyOutcomes = /** @type {const} */ (["copied", "failed", "unconfirmed"]);
export const copyStates = /** @type {const} */ (["idle", "copying", ...copyOutcomes]);
/** @typedef {(typeof copyStates)[number]} CopyState */
/** @typedef {(typeof copyOutcomes)[number]} CopyOutcome */
/** @typedef {{ _tag: "Pressed" } | { _tag: "Finished", state: CopyOutcome }} CopyMessage */
/** @typedef {import("../data/routes").MarkdownHref} MarkdownHref */
/** @typedef {{ readMarkdown: (href: MarkdownHref, signal: AbortSignal) => Promise<string>, writeText: (text: string) => Promise<void> }} CopyTransport */

export const initialCopyState = /** @type {const} */ ("idle");
export const maxMarkdownBytes = 256 * 1024;
export const copyDeadlineMs = 10_000;

/** @param {CopyState} state */
export const copyDisabled = (state) => state === "copying" || state === "unconfirmed";

/** @param {CopyState} state @param {CopyMessage} message @returns {{state: CopyState, run: boolean}} */
export function updateCopyState(state, message) {
  if (message._tag === "Pressed" && !copyDisabled(state)) {
    return { state: "copying", run: true };
  }
  return {
    state: message._tag === "Finished" && state === "copying" ? message.state : state,
    run: false,
  };
}

/** @type {Record<CopyState, string>} */
export const copyStatus = {
  idle: "",
  copying: "Copying Markdown…",
  copied: "Markdown copied to clipboard.",
  failed: "Could not copy. Use View as Markdown to copy the text manually.",
  unconfirmed: "Clipboard write unconfirmed. Check the clipboard before copying manually.",
};

/** @param {MarkdownHref} href @param {CopyTransport} transport @param {AbortSignal} [parent] @returns {Promise<CopyOutcome>} */
export async function copyMarkdown(href, transport, parent) {
  const controller = new AbortController();
  const stop = () => controller.abort();
  const { signal } = controller;
  const timer = setTimeout(stop, copyDeadlineMs);
  parent?.addEventListener("abort", stop, { once: true });
  globalThis.addEventListener?.("pagehide", stop, { once: true });
  let writing = false;
  try {
    parent?.throwIfAborted();
    /** @type {Promise<never>} */
    const stopped = new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
    const text = await Promise.race([transport.readMarkdown(href, signal), stopped]);
    signal.throwIfAborted();
    writing = true;
    await Promise.race([transport.writeText(text), stopped]);
    return "copied";
  } catch {
    // The browser cannot revoke a clipboard write that has already started.
    return writing && signal.aborted ? "unconfirmed" : "failed";
  } finally {
    clearTimeout(timer);
    parent?.removeEventListener("abort", stop);
    globalThis.removeEventListener?.("pagehide", stop);
  }
}

/** @param {string} expectedDigest @param {string} [origin] @returns {CopyTransport} */
export const browserCopyTransport = (expectedDigest, origin = location.origin) => ({
  async readMarkdown(href, signal) {
    const response = await fetch(new URL(href, origin), { signal, redirect: "error" });
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("Missing Markdown");
    }
    const cancel = () => {
      // An aborted fetch may already have errored the stream.
      void reader.cancel().catch(() => undefined);
    };
    signal.addEventListener("abort", cancel, { once: true });
    try {
      const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
      if (
        response.status !== 200 ||
        (type !== "text/markdown" && type !== "text/plain") ||
        Number(response.headers.get("content-length")) > maxMarkdownBytes
      ) {
        throw new Error("Unexpected Markdown response");
      }
      const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
      let bytes = 0;
      let text = "";
      while (true) {
        signal.throwIfAborted();
        const chunk = await reader.read();
        if (chunk.done) {
          break;
        }
        bytes += chunk.value.byteLength;
        if (bytes > maxMarkdownBytes) {
          throw new Error("Markdown too large");
        }
        text += decoder.decode(chunk.value, { stream: true });
      }
      text += decoder.decode();
      if (!/^# [^\s]/.test(text)) {
        throw new Error("Missing article heading");
      }
      const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      const digest = Array.from(new Uint8Array(hash), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
      if (digest !== expectedDigest) {
        throw new Error("Markdown does not match this page");
      }
      return text;
    } finally {
      signal.removeEventListener("abort", cancel);
      cancel();
      reader.releaseLock();
    }
  },
  writeText: (text) => navigator.clipboard.writeText(text),
});

/** @param {string | null} href @returns {href is MarkdownHref} */
export function isMarkdownHref(href) {
  return href !== null && /^\/docs\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\.md$/.test(href);
}

export function pageMarkdownDigest() {
  return document.querySelector('meta[name="markdown-sha256"]')?.getAttribute("content");
}

// The static host only translates DOM events and renders the shared interaction.
export function enhanceMarkdownCopy() {
  const digest = pageMarkdownDigest();
  if (!navigator.clipboard?.writeText || !digest) {
    return;
  }
  const transport = browserCopyTransport(digest);
  for (const button of document.querySelectorAll("button")) {
    const href = button.getAttribute("data-copy-markdown");
    const status = button.parentElement?.querySelector('[role="status"]');
    if (!isMarkdownHref(href) || !status) {
      continue;
    }

    /** @type {CopyState} */
    let state = initialCopyState;
    /** @param {CopyMessage} message */
    const send = (message) => {
      const next = updateCopyState(state, message);
      state = next.state;
      button.disabled = copyDisabled(state);
      button.toggleAttribute("data-disabled", button.disabled);
      status.textContent = copyStatus[state];
      if (next.run) {
        void copyMarkdown(href, transport).then((outcome) =>
          send({ _tag: "Finished", state: outcome }),
        );
      }
    };
    button.hidden = false;
    button.addEventListener("click", () => send({ _tag: "Pressed" }));
  }
}

// Use the rendered text so the clipboard always matches the visible prompt, including its URL.
export function enhancePromptCopy() {
  for (const button of document.querySelectorAll("button")) {
    if (!button.hasAttribute("data-copy-prompt")) {
      continue;
    }
    const code = button.parentElement?.querySelector("code");
    const status = button.parentElement?.querySelector('[role="status"]');
    if (!code || !status) {
      continue;
    }

    /** @type {number | undefined} */
    let timer;
    const reset = () => {
      button.textContent = "Copy";
      button.removeAttribute("data-copied");
      status.removeAttribute("data-failed");
      status.textContent = "";
    };

    const copy = async () => {
      if (button.hasAttribute("aria-busy")) {
        return;
      }
      button.setAttribute("aria-busy", "true");
      window.clearTimeout(timer);
      reset();
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(code.textContent);
        } else {
          window.getSelection()?.selectAllChildren(code);
          if (!document.execCommand("copy")) {
            throw new Error("Clipboard unavailable");
          }
          window.getSelection()?.removeAllRanges();
        }
        button.textContent = "Copied";
        button.setAttribute("data-copied", "");
        status.textContent = "Copied to clipboard.";
        timer = window.setTimeout(reset, 2000);
      } catch {
        window.getSelection()?.selectAllChildren(code);
        status.setAttribute("data-failed", "");
        status.textContent =
          "Couldn’t copy automatically. Use your device’s Copy command on the selected text.";
      } finally {
        button.removeAttribute("aria-busy");
      }
    };
    button.hidden = false;
    button.addEventListener("click", () => void copy());
  }
}
