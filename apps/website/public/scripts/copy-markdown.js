// The only permitted client script: copy a documentation page's Markdown.
for (const button of document.querySelectorAll("button[data-copy-markdown]")) {
  if (!(button instanceof HTMLButtonElement) || !navigator.clipboard?.writeText) continue;
  const href = button.getAttribute("data-copy-markdown");
  const status = button.parentElement?.querySelector('[role="status"]');
  if (!href || !status) continue;
  button.hidden = false;
  button.addEventListener("click", () => {
    void copy();
  });
  async function copy() {
    button.disabled = true;
    status.textContent = "Copying Markdown…";
    try {
      const response = await fetch(href);
      if (!response.ok) throw new Error("Markdown unavailable");
      await navigator.clipboard.writeText(await response.text());
      status.textContent = "Markdown copied to clipboard.";
    } catch {
      status.textContent = "Could not copy. Use View as Markdown to copy the text manually.";
    } finally {
      button.disabled = false;
    }
  }
}
