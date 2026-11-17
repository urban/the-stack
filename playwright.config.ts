import { defineConfig } from "@playwright/test";

const baseURL = process.env.WEBSITE_URL ?? "http://127.0.0.1:4322";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.browser.ts",
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, browserName: "chromium", trace: "retain-on-failure" },
  projects: [
    { name: "routes", testMatch: "**/*.routes.ts" },
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 } } },
    { name: "narrow", use: { viewport: { width: 320, height: 640 } } },
  ],
  webServer: process.env.WEBSITE_URL
    ? undefined
    : {
        // Keep Astro in the foreground so Playwright owns server startup and cleanup.
        command: "pnpm preview --host 127.0.0.1 --port 4322 --ignore-lock",
        url: baseURL,
      },
});
