import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { readdirSync } from "node:fs";

const technologySlugs = readdirSync(new URL("./src/content/technologies/", import.meta.url))
  .filter((name) => name.endsWith(".md"))
  .map((name) => name.slice(0, -3));

export default defineConfig({
  output: "static",
  build: { inlineStylesheets: "never" },
  trailingSlash: "always",
  integrations: [mdx()],
  devToolbar: { enabled: false },
  redirects: {
    "/docs/": "/docs/introduction/",
    "/overview/": "/docs/introduction/",
    "/structure/": "/docs/introduction/",
    "/getting-started/": "/docs/getting-started/",
    "/principles/": "/docs/concepts/values-and-principles/",
    "/skills/": "/docs/concepts/agent-skills/",
    "/guides/": "/docs/concepts/agent-skills/",
    "/the-stack/": "/docs/references/technologies/",
    "/stack/": "/docs/references/technologies/",
    "/the-stack/bun/": "/docs/references/technologies/pnpm/",
    "/the-stack/astro/": "/docs/references/technologies/",
    ...Object.fromEntries(
      technologySlugs.map((slug) => [
        `/the-stack/${slug}/`,
        `/docs/references/technologies/${slug}/`,
      ]),
    ),
  },
});
