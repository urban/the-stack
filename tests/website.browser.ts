import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { routes } from "./site";

const selected = [
  "/",
  "/docs/introduction/",
  "/docs/concepts/application-composition/",
  "/docs/references/technologies/effect/",
];

for (const route of routes) {
  test(`${route}: readable without overflow and accessible`, async ({ page }, info) => {
    const width = info.project.use.viewport!.width;
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (width === 1440 || (width === 375 && selected.includes(route))) {
      const { violations, incomplete } = await new AxeBuilder({ page }).analyze();
      await info.attach("accessibility", {
        body: JSON.stringify({ violations, incomplete }, null, 2),
        contentType: "application/json",
      });
      expect(violations).toEqual([]);
    }
    if ([1440, 375].includes(width) && selected.includes(route)) {
      await info.attach("page", {
        body: await page.screenshot({ fullPage: true }),
        contentType: "image/png",
      });
    }
  });
}

for (const route of selected) {
  test(`${route}: keyboard skip link`, async ({ page }) => {
    await page.goto(route);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
}

test("homepage, documentation, and technology links navigate correctly", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Read the introduction", exact: true }).click();
  await expect(page).toHaveURL("/docs/introduction/");
  const navigation = page.getByRole("navigation", { name: "Documentation", exact: true });
  if (!(await navigation.isVisible())) {
    await page.getByText("Browse docs", { exact: true }).click();
  }
  await navigation.locator('a[href="/docs/references/technologies/"]').click();
  await expect(page).toHaveURL("/docs/references/technologies/");
  await page.locator('dl a[href="/docs/references/technologies/effect/"]').click();
  await expect(page).toHaveURL("/docs/references/technologies/effect/");
  await page.getByRole("article").locator('a[href$="#valid-states"]').focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/docs/concepts/values-and-principles/#valid-states");
  await page.getByRole("link", { name: "The Stack home" }).click();
  await expect(page).toHaveURL("/");
});

test("shared header and article pagination keep their reading paths", async ({ page }) => {
  await page.goto("/");
  const docs = page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Docs", exact: true });
  const homePosition = await docs.boundingBox();
  await docs.click();
  await expect(page).toHaveURL("/docs/introduction/");
  const docsPosition = await docs.boundingBox();
  expect(docsPosition!.x).toBeCloseTo(homePosition!.x, 0);
  const agentsGuide = page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Agents guide", exact: true });
  await expect(agentsGuide).toBeVisible();
  await expect(agentsGuide).toHaveAttribute("href", "/llms.txt");
  await expect(
    page
      .getByRole("navigation", { name: "Project links", exact: true })
      .getByRole("link", { name: "GitHub", exact: true }),
  ).toHaveAttribute("href", "https://github.com/urban/the-stack");
  const pagination = page.getByRole("navigation", { name: "Previous and next pages" });
  await pagination.getByRole("link", { name: "Next page → Getting started" }).click();
  await expect(page).toHaveURL("/docs/getting-started/");
  await pagination.getByRole("link", { name: "← Previous page Introduction" }).click();
  await expect(page).toHaveURL("/docs/introduction/");
});

test("wide reading rails stay visible and the outline tracks scrolling", async ({ page }, info) => {
  test.skip(info.project.use.viewport!.width !== 1440, "Right outline is shown on wide screens.");
  // Keep sections at distinct scroll positions even when the article is short.
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/introduction/");
  await page.evaluate(() => document.fonts.ready);
  const outline = page.getByRole("navigation", { name: "On this page", exact: true });
  const first = outline.getByRole("link", { name: "The problem it addresses", exact: true });
  const last = outline.getByRole("link", { name: "What this release provides", exact: true });
  const supportsHighlight = await page.evaluate(() => CSS.supports("scroll-target-group: auto"));
  if (supportsHighlight) await expect(first).toHaveCSS("font-weight", "600");
  await last.click();
  const sidebar = page.getByRole("complementary", { name: "Docs navigation", exact: true });
  await expect(page.getByRole("banner")).toBeInViewport();
  await expect(sidebar.locator(":scope > div")).toBeInViewport();
  await expect(outline).toBeInViewport();
  if (supportsHighlight) await expect(last).toHaveCSS("font-weight", "600");
  await first.click();
  if (supportsHighlight) await expect(first).toHaveCSS("font-weight", "600");
  // Scrolling must update the outline even when the fragment remains on the first section.
  await page.mouse.wheel(0, 2000);
  await expect(page).toHaveURL(/#the-problem-it-addresses$/);
  if (supportsHighlight) await expect(last).toHaveCSS("font-weight", "600");
  const docsLink = page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Docs", exact: true });
  const sidebarPosition = await sidebar.boundingBox();
  const link = await docsLink.boundingBox();
  expect(link!.x).toBeCloseTo(sidebarPosition!.x + sidebarPosition!.width, 0);
});
