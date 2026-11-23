import type { APIRoute } from "astro";
import { getDocumentationPages } from "../../data/documentation";
import { documentationMarkdown } from "../../data/markdown";

export async function getStaticPaths() {
  return (await getDocumentationPages()).map(({ href }) => ({
    params: { slug: href.slice("/docs/".length) },
  }));
}

export const GET: APIRoute = async (context) => {
  const pageUrl = new URL(context.url.pathname.slice(0, -3), context.url);
  const response = await context.rewrite(pageUrl);
  if (!response.ok) throw new Error(`Unable to render Markdown for ${pageUrl.pathname}`);
  return new Response(documentationMarkdown(await response.text(), pageUrl), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
