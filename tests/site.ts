import { load } from "cheerio";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("../apps/website/dist/", import.meta.url));
export const read = (path: string) => readFileSync(join(output, path), "utf8");
export const files = readdirSync(output, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(output, join(entry.parentPath, entry.name)));
export const htmlPages = files
  .filter((path) => path.endsWith(".html"))
  .map((path) => ({
    path,
    route: `/${path.replace(/index\.html$/, "")}`,
    $: load(read(path)),
  }));
export const pages = htmlPages.filter(({ $ }) => !$('meta[http-equiv="refresh"]').length);
export const routes = pages
  .filter(({ path }) => path.endsWith("index.html"))
  .map(({ route }) => route);
