import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { routes } from "./site";

const selected = [
  "/",
  "/docs/introduction",
  "/docs/concepts/application-composition",
  "/docs/concepts/local-first-application",
  "/docs/references/technologies",
  "/docs/references/technologies/effect",
  "/docs/references/technologies/sqlite",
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
  await page.getByRole("link", { name: "Values and principles", exact: true }).click();
  await expect(page).toHaveURL("/docs/concepts/values-and-principles");
  await page.getByRole("link", { name: "The Stack home" }).click();
  await page.getByRole("link", { name: "Read the guide", exact: true }).click();
  await expect(page).toHaveURL("/docs/introduction");
  const navigation = page.getByRole("navigation", { name: "Documentation", exact: true });
  if (!(await navigation.isVisible())) {
    await page.getByText("Browse docs", { exact: true }).click();
  }
  await navigation.locator('a[href="/docs/references/technologies"]').click();
  await expect(page).toHaveURL("/docs/references/technologies");
  await page.locator('dl a[href="/docs/references/technologies/effect"]').click();
  await expect(page).toHaveURL("/docs/references/technologies/effect");
  await page.getByRole("article").locator('a[href$="#valid-states"]').focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/docs/concepts/values-and-principles#valid-states");
  await page.getByRole("link", { name: "The Stack home" }).click();
  await expect(page).toHaveURL("/");
});

for (const route of ["/", "/docs/introduction"]) {
  test(`${route}: the shared footer follows system appearance and supports overrides`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(route);
    const footer = page.getByRole("contentinfo");
    const appearance = footer.getByRole("group", { name: "Appearance" });
    const author = footer.getByRole("link", { name: "Urban Faubion" });
    const light = appearance.getByRole("radio", { name: "Light" });
    const dark = appearance.getByRole("radio", { name: "Dark" });
    const system = appearance.getByRole("radio", { name: "System" });
    await expect(author).toHaveAttribute("href", "https://urban.faubion.com");
    await expect(author).toHaveCSS("text-decoration-line", "none");
    await expect(system).toBeChecked();

    const sidebar = page.getByRole("complementary", { name: "Docs navigation", exact: true });
    if (await sidebar.isVisible()) {
      const dividerColor = await page
        .getByRole("navigation", { name: "Main navigation", exact: true })
        .evaluate((nav) => getComputedStyle(nav, "::before").borderLeftColor);
      await expect(sidebar).toHaveCSS("border-right-color", dividerColor);
    }

    const body = page.locator("body");
    const darkBackground = await body.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);

    await light.click();
    await expect(body).toHaveCSS("color-scheme", "light");
    await expect(body).not.toHaveCSS("background-color", darkBackground);
    const lightBackground = await body.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );

    await page.emulateMedia({ colorScheme: "light" });
    await light.press("ArrowRight");
    await expect(dark).toBeChecked();
    await expect(body).toHaveCSS("background-color", darkBackground);
    await system.click();
    await expect(body).toHaveCSS("background-color", lightBackground);
  });
}

test("the homepage puts its principles beside or below the hero", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const hero = page.getByRole("region", { name: "Build local-first apps that embrace change." });
  const principles = page.getByRole("region", { name: "How it works" });
  const heroBox = (await hero.boundingBox())!;
  const principlesBox = (await principles.boundingBox())!;

  if (page.viewportSize()!.width >= 1024) {
    expect(principlesBox.x).toBeGreaterThan(heroBox.x + heroBox.width);
    expect(principlesBox.y).toBeCloseTo(heroBox.y, 0);
  } else {
    expect(principlesBox.x).toBeCloseTo(heroBox.x, 0);
    expect(principlesBox.y).toBeGreaterThanOrEqual(heroBox.y + heroBox.height);
  }

  const first = (await principles.getByRole("heading", { level: 3 }).first().boundingBox())!;
  const last = (await principles.getByRole("heading", { level: 3 }).last().boundingBox())!;
  expect(last.x).toBeCloseTo(first.x, 0);
  expect(last.y).toBeGreaterThan(first.y);
});

test("shared header and article pagination keep their reading paths", async ({ page }) => {
  await page.goto("/");
  const docs = page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Docs", exact: true });
  const homePosition = await docs.boundingBox();
  await docs.click();
  await expect(page).toHaveURL("/docs/introduction");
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
  await pagination.getByRole("link", { name: "Next page → Values and principles" }).click();
  await expect(page).toHaveURL("/docs/concepts/values-and-principles");
  await pagination.getByRole("link", { name: "← Previous page Introduction" }).click();
  await expect(page).toHaveURL("/docs/introduction");
});

test("wide reading rails stay visible and the outline tracks scrolling", async ({ page }, info) => {
  test.skip(info.project.use.viewport!.width !== 1440, "Right outline is shown on wide screens.");
  // Keep sections at distinct scroll positions even when the article is short.
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/introduction");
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

test("Markdown can be viewed and copied with the keyboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/concepts/local-first-application#main");
  const link = page.getByRole("link", { name: "View as Markdown" });
  await expect(link).toHaveAttribute("href", "/docs/concepts/local-first-application.md");
  const markdown = await (
    await page.request.get("/docs/concepts/local-first-application.md")
  ).text();
  const copy = page.getByRole("button", { name: "Copy as Markdown", exact: true });
  await copy.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Markdown copied to clipboard.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(markdown);
  await link.click();
  await expect(page).toHaveURL("/docs/concepts/local-first-application.md");
  await expect(page.locator("body")).toContainText("# A local-first application");
});

test("Markdown copy failures offer a working manual alternative and can be retried", async ({
  page,
}) => {
  await page.goto("/docs/introduction");
  await page.route("**/docs/introduction.md", (route) => route.fulfill({ status: 503 }));
  const copy = page.getByRole("button", { name: "Copy as Markdown", exact: true });
  await copy.click();
  await expect(page.getByRole("status")).toContainText("Could not copy. Use View as Markdown");
  await expect(copy).toBeEnabled();
  await expect(page.getByRole("link", { name: "View as Markdown" })).toHaveAttribute(
    "href",
    "/docs/introduction.md",
  );
  await page.unroute("**/docs/introduction.md");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await copy.click();
  await expect(page.getByRole("status")).toHaveText("Markdown copied to clipboard.");
});

test("clipboard denial is reported without claiming success", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: () => Promise.reject(new DOMException("Permission denied", "NotAllowedError")),
    });
  });
  await page.goto("/docs/introduction");
  await page.getByRole("button", { name: "Copy as Markdown", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Could not copy.");
});

test("without the Clipboard API the Markdown link remains available", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/docs/introduction");
  await expect(page.getByRole("button", { name: "Copy as Markdown" })).toHaveCount(0);
  await page.getByRole("link", { name: "View as Markdown" }).click();
  await expect(page).toHaveURL("/docs/introduction.md");
  await expect(page.locator("body")).toContainText("# Introduction");
});

test("docs and Markdown remain readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/docs/introduction");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Introduction");
    await expect(page.getByRole("button", { name: "Copy as Markdown" })).toHaveCount(0);
    await page.getByRole("link", { name: "View as Markdown" }).click();
    await expect(page).toHaveURL("/docs/introduction.md");
    await expect(page.locator("body")).toContainText("# Introduction");

    await page.goto("/docs/references/technologies");
    await page.getByRole("article").getByRole("link", { name: "Effect", exact: true }).click();
    await expect(page).toHaveURL("/docs/references/technologies/effect");
    await expect(page.getByRole("heading", { name: "Principles it supports" })).toBeVisible();
    await page.getByRole("link", { name: "View as Markdown" }).click();
    await expect(page).toHaveURL("/docs/references/technologies/effect.md");
    await expect(page.locator("body")).toContainText("## Principles it supports");
  } finally {
    await context.close();
  }
});
