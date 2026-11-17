import { expect, test } from "@playwright/test";
import { routes } from "./site";

test("published routes return successful responses", async ({ request }) => {
  for (const route of routes) {
    expect((await request.get(route)).status(), route).toBe(200);
  }
});

for (const [from, to] of [
  ["/overview/", "/docs/introduction/"],
  ["/skills/", "/docs/concepts/agent-skills/"],
  ["/the-stack/effect/", "/docs/references/technologies/effect/"],
]) {
  test(`${from} redirects to ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  });
}

test("agent overview and missing-page responses", async ({ request }) => {
  const overview = await request.get("/llms.txt");
  expect(overview.status()).toBe(200);
  expect(overview.headers()["content-type"]).toMatch(/text\/plain/);
  expect((await overview.text()).trim()).not.toBe("");
  expect((await request.get("/not-a-real-page/")).status()).toBe(404);
});
