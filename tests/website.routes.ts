import { expect, test } from "@playwright/test";
import { routes } from "./site";
import { documentationRedirects } from "../apps/website/src/data/redirects";

test("retired documentation URLs reach their canonical articles", async ({ page, request }) => {
  for (const [previous, destination] of Object.entries(documentationRedirects)) {
    await page.goto(previous);
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const alias = await request.get(`${previous}.md`);
    const canonical = await request.get(`${destination.split("#")[0]}.md`);
    expect(alias.status()).toBe(200);
    expect(alias.headers()["content-type"]).toMatch(/text\/(?:markdown|plain)/);
    expect(await alias.text()).toBe(await canonical.text());
  }
});

test("published routes return successful responses", async ({ request }) => {
  for (const route of routes) {
    expect((await request.get(route)).status(), route).toBe(200);
  }
});

test("all docs have Markdown responses and slashless URLs", async ({ request }) => {
  for (const route of routes.filter((route) => route.startsWith("/docs/"))) {
    const page = await request.get(route);
    expect(new URL(page.url()).pathname).toBe(route);
    const markdown = await request.get(`${route}.md`);
    expect(markdown.status(), route).toBe(200);
    expect(markdown.headers()["content-type"]).toMatch(/text\/(?:markdown|plain)/);
    expect(await markdown.text()).toMatch(/^# .+\n/);
  }
  expect((await request.get("/index.md")).status()).toBe(404);
  expect((await request.get("/docs/does-not-exist.md")).status()).toBe(404);
});

test("docs entry point redirects to the introduction", async ({ page }) => {
  await page.goto("/docs");
  await expect(page).toHaveURL("/docs/introduction");
});

test("agent overview and missing-page responses", async ({ request }) => {
  const overview = await request.get("/llms.txt");
  expect(overview.status()).toBe(200);
  expect(overview.headers()["content-type"]).toMatch(/text\/plain/);
  expect((await overview.text()).trim()).not.toBe("");
  const explicit = await request.get("/404.html");
  expect(explicit.status()).toBe(200);
  const missing = await request.get("/not-a-real-page/");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toBe(await explicit.text());
});

test("missing pages retain keyboard access to the introduction", async ({ page }) => {
  const response = await page.goto("/not-a-real-page");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Page not found — The Stack");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Start with the introduction" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/docs/introduction");
});
