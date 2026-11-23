import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

export default defineConfig({
  output: "static",
  build: { format: "file", inlineStylesheets: "never" },
  trailingSlash: "never",
  integrations: [mdx()],
  devToolbar: { enabled: false },
  redirects: {
    "/docs": "/docs/introduction",
  },
});
