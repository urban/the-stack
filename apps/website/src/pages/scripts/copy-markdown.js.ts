import type { APIRoute } from "astro";
import source from "../../components/copy-markdown.js?raw";

// Publish just the clipboard adapter, with no Effect runtime or hydration.
export const GET: APIRoute = () =>
  new Response(`${source}\nenhanceMarkdownCopy();\n`, {
    headers: { "Content-Type": "text/javascript; charset=utf-8" },
  });
