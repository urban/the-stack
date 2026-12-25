import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import manifest from "../package.json" with { type: "json" };
import { routes } from "./site";

const viewportWidth = (page: Page) => {
  const viewport = page.viewportSize();
  if (!viewport) {
    throw new Error("Browser tests require an explicit viewport");
  }
  return viewport.width;
};

const bounds = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (!box) {
    throw new Error(`Missing layout box for ${locator.toString()}`);
  }
  return box;
};

const gridSize = (nodes: Array<Element>) => {
  const boxes = nodes.map((node) => node.getBoundingClientRect());
  return {
    columns: new Set(boxes.map((box) => box.x)).size,
    rows: new Set(boxes.map((box) => box.y)).size,
  };
};

const selected = [
  "/",
  "/docs/introduction",
  "/docs/skills",
  "/docs/concepts/application-composition",
  "/docs/concepts/local-and-distributed",
  "/docs/concepts/values-and-principles",
  "/docs/concepts/local-first-application",
  "/docs/concepts/execution-policies",
  "/docs/concepts/effect-ui-integration",
  "/docs/concepts/agent-workflows",
  "/docs/references/technologies",
  "/docs/references/technologies/effect",
  "/docs/references/technologies/sqlite",
];

for (const route of routes) {
  test(`${route}: readable without overflow and accessible`, async ({ page }, info) => {
    const width = viewportWidth(page);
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
  await page.getByRole("link", { name: "Design principles", exact: true }).click();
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
  test(`${route}: the page follows system appearance without manual controls`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(route);
    const footer = page.getByRole("contentinfo");
    const author = footer.getByRole("link", { name: "Urban Faubion" });
    await expect(author).toHaveAttribute("href", "https://urban.faubion.com");
    await expect(author).toHaveCSS("text-decoration-line", "none");
    await expect(footer.getByRole("radio")).toHaveCount(0);
    await expect(footer.getByRole("group", { name: "Appearance" })).toHaveCount(0);
    const github = footer.getByRole("link", { name: "GitHub", exact: true });
    await expect(page.getByRole("banner").getByRole("link", { name: "GitHub" })).toHaveCount(0);
    await expect(github).toHaveAttribute("href", "https://github.com/urban/the-stack");
    const version = footer.getByText(`v${manifest.version}`, { exact: true });
    await expect(version).toBeVisible();
    const versionBox = await bounds(version);
    const iconBox = await bounds(github);
    const authorBox = await bounds(footer.locator("p"));
    expect(versionBox.x).toBeGreaterThan(authorBox.x + authorBox.width);
    expect(iconBox.x).toBeGreaterThan(versionBox.x + versionBox.width);
    expect(iconBox.y + iconBox.height / 2).toBeCloseTo(versionBox.y + versionBox.height / 2, 0);
    expect(iconBox.y + iconBox.height / 2).toBeCloseTo(authorBox.y + authorBox.height / 2, 0);
    await expect(github.locator("svg")).toBeVisible();
    await expect(github).toHaveText("");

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

    await page.emulateMedia({ colorScheme: "light" });
    await expect(body).not.toHaveCSS("background-color", darkBackground);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(body).toHaveCSS("background-color", darkBackground);
  });
}

test("the homepage leads from core concepts to skills and project instructions", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const hero = page.getByRole("region", { name: "Build apps that are easy to change." });
  const concepts = page.getByRole("navigation", { name: "Core concepts" });
  const workflow = page.getByRole("region", { name: "How it works" });
  const prompt = workflow.getByRole("region", { name: "Ask your agent" });
  const toolkit = page.getByRole("region", { name: "Make it part of your toolkit" });
  const layout = await bounds(page.locator("main > div"));
  const heroBox = await bounds(hero);
  const conceptsBox = await bounds(concepts);
  const workflowBox = await bounds(workflow);
  const promptBox = await bounds(prompt);
  const toolkitBox = await bounds(toolkit);
  expect(conceptsBox.y).toBeGreaterThanOrEqual(heroBox.y + heroBox.height);
  expect(workflowBox.y).toBeGreaterThanOrEqual(conceptsBox.y + conceptsBox.height);
  expect(promptBox.y).toBeGreaterThan(workflowBox.y);
  expect(toolkitBox.y).toBeGreaterThanOrEqual(workflowBox.y + workflowBox.height);
  expect(heroBox.width).toBeCloseTo(layout.width * (viewportWidth(page) >= 900 ? 0.6 : 1), 0);
  for (const box of [conceptsBox, workflowBox, promptBox, toolkitBox]) {
    expect(box.x).toBeCloseTo(heroBox.x, 0);
    expect(box.width).toBeCloseTo(layout.width, 0);
  }

  const skills = workflow.locator("div > h3 + p");
  await expect(skills.getByRole("link")).toHaveText(["stack-setup", "stack-adopt", "stack-update"]);
  const headings = workflow
    .getByRole("heading", { level: 3 })
    .filter({ hasNotText: "Ask your agent" });
  await expect(headings).toHaveText([
    "Start a new app",
    "Adopt incrementally",
    "Keep a project current",
  ]);
  expect((await bounds(headings.first())).y).toBeGreaterThan(promptBox.y + promptBox.height);
  const columns = viewportWidth(page) > 800 ? 3 : 1;
  for (const row of [headings, skills, concepts.getByRole("link"), concepts.locator("h3 + p")]) {
    await expect(row).toHaveCount(3);
    expect(await row.evaluateAll(gridSize)).toEqual({ columns, rows: 3 / columns });
  }
  await hero.getByRole("link", { name: "Explore with your agent" }).click();
  await expect(page).toHaveURL("/#how-it-works");
  await expect(workflow.getByRole("heading", { name: "How it works" })).toBeInViewport();
});

test("Read the guide fills on hover and keyboard focus without underlining", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "Read the guide", exact: true });
  const ink = await link.evaluate((el) => getComputedStyle(el).color);
  await expect(link).not.toHaveCSS("background-color", ink);
  await link.hover();
  await expect(link).toHaveCSS("background-color", ink);
  await expect(link).toHaveCSS("text-decoration-line", "none");
  await page.mouse.move(0, 0);
  await page.getByRole("link", { name: "Explore with your agent" }).focus();
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("background-color", ink);
  await expect(link).toHaveCSS("text-decoration-line", "none");
});

test("each homepage Copy button writes just its prompt and reports success", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  for (const [name, label] of [
    ["Ask your agent", "Copy agent prompt"],
    ["Make it part of your toolkit", "Copy project instructions"],
  ]) {
    const region = page.getByRole("region", { name });
    const text = region.locator("code").filter({ hasText: "https://" });
    const button = region.getByRole("button", { name: label, exact: true });
    await expect(button).toHaveText("Copy");
    if (name === "Ask your agent") {
      await button.click();
    } else {
      await button.press("Enter");
    }
    await expect(region.getByRole("status")).toHaveText("Copied to clipboard.");
    await expect(button).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      await text.textContent(),
    );
  }
  await expect(page.getByRole("button")).toHaveText(["Copy", "Copy"]);
  await expect(page.getByRole("status")).toHaveText(["", ""]);
});

test("a denied prompt copy selects the text for manual copying and allows retry", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      configurable: true,
      value: () => {
        Reflect.deleteProperty(navigator.clipboard, "writeText");
        return Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
      },
    });
  });
  await page.goto("/");
  const prompt = page.getByRole("region", { name: "Ask your agent" });
  const copy = prompt.getByRole("button");
  await copy.click();
  await expect(copy).toHaveText("Copy");
  await expect(prompt.getByRole("status")).toContainText("Couldn’t copy automatically.");
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
    await prompt.locator("code").textContent(),
  );
  await copy.click();
  await expect(prompt.getByRole("status")).toHaveText("Copied to clipboard.");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await prompt.locator("code").textContent(),
  );
});

test("homepage prompts select as a whole and link to the guide without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("button")).toHaveCount(0);
    const guide = "https://the-stack.urbanfaubion.com/llms.txt";
    for (const name of ["Ask your agent", "Make it part of your toolkit"]) {
      const region = page.getByRole("region", { name });
      await expect(region.getByRole("link", { name: guide })).toHaveAttribute("href", guide);
      const text = region.locator("code").filter({ hasText: guide });
      await text.click({ position: { x: 5, y: 10 } });
      expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
        await text.textContent(),
      );
    }
    await page.getByRole("link", { name: "Read the guide", exact: true }).click();
    await expect(page).toHaveURL("/docs/introduction");
  } finally {
    await context.close();
  }
});

test("concepts and skills link directly to their documentation", async ({ page }) => {
  await page.goto("/");
  const concepts = page.getByRole("navigation", { name: "Core concepts" });
  for (const [title, path] of [
    ["Design principles", "concepts/values-and-principles"],
    ["Technology choices", "references/technologies"],
    ["Tight feedback loops", "concepts/automated-checks"],
  ]) {
    const heading = concepts.getByRole("heading", { name: title, exact: true });
    await expect(heading.getByRole("link", { name: title, exact: true })).toHaveAttribute(
      "href",
      `/docs/${path}`,
    );
  }
  const workflow = page.getByRole("region", { name: "How it works" });
  for (const [title, anchor] of [
    ["load a skill", "load-a-skill"],
    ["stack-setup", "set-up-a-new-project"],
    ["stack-adopt", "adopt-the-stack"],
    ["stack-update", "update-a-stack-project"],
  ]) {
    await expect(workflow.getByRole("link", { name: title, exact: true })).toHaveAttribute(
      "href",
      `/docs/skills#${anchor}`,
    );
  }
  await page.getByRole("link", { name: "Read the guide", exact: true }).click();
  await page.getByRole("article").getByRole("link", { name: "what must survive" }).click();
  await expect(page).toHaveURL("/docs/concepts/local-and-distributed");
  await page
    .getByRole("article")
    .getByRole("link", { name: "how Notes handles a lost reply" })
    .click();
  await expect(page).toHaveURL("/docs/concepts/local-first-application#review-a-lost-reply");
});

test("shared header and article pagination keep their reading paths", async ({ page }) => {
  await page.goto("/");
  const mainNav = page.getByRole("navigation", { name: "Main navigation", exact: true });
  const dividerPosition = () =>
    mainNav.evaluate(
      (nav) =>
        nav.getBoundingClientRect().left +
        Number.parseFloat(getComputedStyle(nav, "::before").left),
    );
  const docs = mainNav.getByRole("link", { name: "Docs", exact: true });
  const homePosition = await bounds(docs);
  const homeDivider = await dividerPosition();
  await docs.click();
  await expect(page).toHaveURL("/docs/introduction");
  const docsPosition = await bounds(docs);
  expect(docsPosition.x).toBeCloseTo(homePosition.x, 0);
  const docsDivider = await dividerPosition();
  expect(docsDivider).toBeCloseTo(homeDivider, 0);
  const sidebar = page.getByRole("complementary", { name: "Docs navigation", exact: true });
  if (await sidebar.isVisible()) {
    const sidebarDivider = await sidebar.evaluate(
      (rail) =>
        rail.getBoundingClientRect().right -
        Number.parseFloat(getComputedStyle(rail).borderRightWidth),
    );
    expect(docsDivider).toBeCloseTo(sidebarDivider, 0);
    expect(docsPosition.x).toBeGreaterThan(sidebarDivider);
  }
  const agentsGuide = mainNav.getByRole("link", { name: "Agents guide", exact: true });
  await expect(agentsGuide).toBeVisible();
  await expect(agentsGuide).toHaveAttribute("href", "/llms.txt");
  const pagination = page.getByRole("navigation", { name: "Previous and next pages" });
  await pagination.getByRole("link", { name: "Next page → Values and principles" }).click();
  await expect(page).toHaveURL("/docs/concepts/values-and-principles");
  await pagination.getByRole("link", { name: "Next page → Application composition" }).click();
  await expect(page).toHaveURL("/docs/concepts/application-composition");
  await pagination.getByRole("link", { name: "← Previous page Values and principles" }).click();
  await expect(page).toHaveURL("/docs/concepts/values-and-principles");
  await pagination.getByRole("link", { name: "← Previous page Introduction" }).click();
  await expect(page).toHaveURL("/docs/introduction");
  await page.getByRole("article").getByRole("link", { name: "choose a skill" }).click();
  await expect(page).toHaveURL("/docs/skills");
  await pagination.getByRole("link", { name: "Next page → Notes case study" }).click();
  await expect(page).toHaveURL("/docs/concepts/local-first-application");
  await pagination.getByRole("link", { name: "← Previous page Using the skills" }).click();
  await expect(page).toHaveURL("/docs/skills");
});

test("wide reading rails stay visible and the outline tracks scrolling", async ({ page }) => {
  test.skip(viewportWidth(page) !== 1440, "Right outline is shown on wide screens.");
  // Keep sections at distinct scroll positions even when the article is short.
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/introduction");
  await page.evaluate(() => document.fonts.ready);
  const outline = page.getByRole("navigation", { name: "On this page", exact: true });
  const first = outline.getByRole("link", { name: "Start with one action", exact: true });
  const last = outline.getByRole("link", { name: "Try it in a project", exact: true });
  const supportsHighlight = await page.evaluate(() => CSS.supports("scroll-target-group: auto"));
  const active = outline.locator("a:target-current");
  if (supportsHighlight) {
    await expect(active).toHaveAttribute("href", "#start-with-one-action");
    await expect(active).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(active).toHaveCSS("color", "rgb(42, 104, 166)");
  }
  await last.click();
  const sidebar = page.getByRole("complementary", { name: "Docs navigation", exact: true });
  await expect(page.getByRole("banner")).toBeInViewport();
  await expect(sidebar.locator(":scope > div")).toBeInViewport();
  await expect(outline).toBeInViewport();
  if (supportsHighlight) {
    await expect(active).toHaveAttribute("href", "#try-it-in-a-project");
  }
  await first.click();
  if (supportsHighlight) {
    await expect(active).toHaveAttribute("href", "#start-with-one-action");
  }
  // Scrolling must update the outline even when the fragment remains on the first section.
  await page.mouse.wheel(0, 2000);
  await expect(page).toHaveURL(/#start-with-one-action$/);
  if (supportsHighlight) {
    await expect(active).toHaveAttribute("href", "#try-it-in-a-project");
  }
  const docsLink = page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Docs", exact: true });
  await expect(docsLink).toBeInViewport();
});

test("the outline marker slides to the current section as you scroll", async ({ page }) => {
  test.skip(viewportWidth(page) !== 1440, "Right outline is shown on wide screens.");
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/docs/introduction");
  await page.evaluate(() => document.fonts.ready);
  const supportsMarker = await page.evaluate(
    () =>
      CSS.supports("scroll-target-group: auto") &&
      CSS.supports("top: anchor(top)") &&
      CSS.supports("height: anchor-size(height)"),
  );
  test.skip(
    !supportsMarker,
    "Sliding outline markers require scroll markers and anchor positioning.",
  );

  const outline = page.getByRole("navigation", { name: "On this page", exact: true });
  const rail = outline.getByRole("list");
  const active = outline.locator("a:target-current");
  await expect(active).toHaveAttribute("href", "#start-with-one-action");
  await rail.evaluate((list) => {
    let slides = 0;
    list.setAttribute("data-slide-count", String(slides));
    list.addEventListener("transitionrun", (event) => {
      if (
        "pseudoElement" in event &&
        "propertyName" in event &&
        event.pseudoElement === "::after" &&
        event.propertyName === "top"
      ) {
        list.setAttribute("data-slide-count", String(++slides));
      }
    });
  });
  const slideCount = async () => Number(await rail.getAttribute("data-slide-count"));
  const markerOffset = () =>
    rail.evaluate((list) => {
      const item = list.querySelector("a:target-current");
      if (!item) {
        return Number.NaN;
      }
      const markerTop = Number.parseFloat(getComputedStyle(list, "::after").top);
      return markerTop - (item.getBoundingClientRect().top - list.getBoundingClientRect().top);
    });

  await page.mouse.move(700, 300);
  await page.mouse.wheel(0, 4000);
  await expect(active).toHaveAttribute("href", "#try-it-in-a-project");
  await expect.poll(slideCount).toBeGreaterThan(0);
  await expect.poll(markerOffset).toBeCloseTo(0, 0);
  const slidesDown = await slideCount();

  await page.mouse.wheel(0, -4000);
  await expect(active).toHaveAttribute("href", "#start-with-one-action");
  await expect.poll(slideCount).toBeGreaterThan(slidesDown);
  await expect.poll(markerOffset).toBeCloseTo(0, 0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  const markerDuration = await rail.evaluate(
    (list) => getComputedStyle(list, "::after").transitionDuration,
  );
  expect(markerDuration).toBe("0s");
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
  await expect(page.locator("body")).toContainText("# Notes case study");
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
    await expect(page.getByRole("heading", { name: "References", exact: true })).toBeVisible();
    await page.getByRole("link", { name: "View as Markdown" }).click();
    await expect(page).toHaveURL("/docs/references/technologies/effect.md");
    await expect(page.locator("body")).toContainText("## References");
  } finally {
    await context.close();
  }
});
