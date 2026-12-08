import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  build: { format: "file", inlineStylesheets: "never" },
  trailingSlash: "never",
  devToolbar: { enabled: false },
  redirects: {
    "/docs": "/docs/introduction",
  },
});
