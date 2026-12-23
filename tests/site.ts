import { load } from "cheerio";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("../dist/", import.meta.url));
export const read = (path: string) => readFileSync(join(output, path), "utf8");
export const files = readdirSync(output, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(output, join(entry.parentPath, entry.name)));
export const htmlPages = files
  .filter((path) => path.endsWith(".html"))
  .map((path) => ({
    path,
    route: `/${path.replaceAll(/(?:^|\/)index\.html$|\.html$/g, (match) => (match.startsWith("/") ? "/" : ""))}`,
    $: load(read(path)),
  }));
export const pages = htmlPages.filter(({ $ }) => !$('meta[http-equiv="refresh"]').length);
export const routes = pages.filter(({ path }) => path !== "404.html").map(({ route }) => route);

export function fileForPath(pathname: string) {
  const path = decodeURIComponent(pathname).replace(/^\//, "");
  if (!path) {
    return "index.html";
  }
  if (files.includes(path)) {
    return path;
  }
  return `${path.replace(/\/$/, "")}.html`;
}
