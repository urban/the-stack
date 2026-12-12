// @ts-check

export const copyOutcomes = /** @type {const} */ (["copied", "failed"]);
export const copyStates = /** @type {const} */ (["idle", "copying", ...copyOutcomes]);
/** @typedef {(typeof copyStates)[number]} CopyState */
/** @typedef {(typeof copyOutcomes)[number]} CopyOutcome */
/** @typedef {{ _tag: "Pressed" } | { _tag: "Finished", state: CopyOutcome }} CopyMessage */
/** @typedef {{ readMarkdown: (href: string) => Promise<string>, writeText: (text: string) => Promise<void> }} CopyTransport */

export const initialCopyState = /** @type {const} */ ("idle");

/** @param {CopyState} state @param {CopyMessage} message @returns {CopyState} */
export const updateCopyState = (state, message) =>
  message._tag === "Pressed"
    ? state === "copying"
      ? state
      : "copying"
    : state === "copying"
      ? message.state
      : state;

/** @type {Record<CopyState, string>} */
export const copyStatus = {
  idle: "",
  copying: "Copying Markdown…",
  copied: "Markdown copied to clipboard.",
  failed: "Could not copy. Use View as Markdown to copy the text manually.",
};

/** @param {string} href @param {CopyTransport} transport @returns {Promise<CopyOutcome>} */
export async function copyMarkdown(href, transport) {
  try {
    await transport.writeText(await transport.readMarkdown(href));
    return "copied";
  } catch {
    return "failed";
  }
}

/** @type {CopyTransport} */
export const browserCopyTransport = {
  async readMarkdown(href) {
    const response = await fetch(href);
    if (!response.ok) throw new Error("Markdown unavailable");
    return response.text();
  },
  writeText: (text) => navigator.clipboard.writeText(text),
};

// The links and article already work without this production enhancement.
export function enhanceMarkdownCopy() {
  if (!navigator.clipboard?.writeText) return;

  for (const button of document.querySelectorAll("button[data-copy-markdown]")) {
    if (!(button instanceof HTMLButtonElement)) continue;
    const href = button.getAttribute("data-copy-markdown");
    const status = button.parentElement?.querySelector('[role="status"]');
    if (!href || !status) continue;

    /** @type {CopyState} */
    let state = initialCopyState;
    /** @param {CopyMessage} message */
    const send = (message) => {
      state = updateCopyState(state, message);
      button.disabled = state === "copying";
      button.toggleAttribute("data-disabled", button.disabled);
      status.textContent = copyStatus[state];
    };

    button.hidden = false;
    button.addEventListener("click", () => {
      if (state === "copying") return;
      send({ _tag: "Pressed" });
      void copyMarkdown(href, browserCopyTransport).then((state) =>
        send({ _tag: "Finished", state }),
      );
    });
  }
}
