import { defineConfig } from "oxfmt";

export default defineConfig({
  printWidth: 100,
  ignorePatterns: [
    "**/node_modules/**",
    "**/dist/**",
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    "design/**",
    "pnpm-lock.yaml",
  ],
});
