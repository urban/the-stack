import { defineConfig } from "oxfmt";

export default defineConfig({
  astro: true,
  printWidth: 100,
  ignorePatterns: [
    "**/node_modules/**",
    "**/dist/**",
    "**/.astro/**",
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    "design/**",
    "pnpm-lock.yaml",
  ],
});
