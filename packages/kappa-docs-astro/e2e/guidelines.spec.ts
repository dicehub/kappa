import { expect, test, type Page } from "@playwright/test";

const centering = "/docs/guidelines/content-centering";

async function expectCentered(page: Page) {
  for (const selector of [".docs-page-header__title-row", ".docs-article"]) {
    await expect.poll(() => page.locator(selector).evaluate(node => {
      const { left, right } = node.getBoundingClientRect();
      return Math.abs((left + right - document.documentElement.clientWidth) / 2);
    })).toBeLessThanOrEqual(1);
  }
}

test("Library and Guidelines follow links, search, history and deep links", async ({ page }) => {
  await page.goto("/docs/components");
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  const library = nav.getByRole("link", { name: "Library", exact: true });
  const guidelines = nav.getByRole("link", { name: "Guidelines", exact: true });
  const current = nav.locator('[aria-current="page"]');
  await expect(library).toHaveAttribute("aria-current", "true");
  await nav.getByRole("link", { name: "Tree View", exact: true }).scrollIntoViewIfNeeded();
  await expect(guidelines).toBeInViewport();
  await guidelines.press("Enter");
  await expect(page).toHaveURL(/\/docs\/guidelines\/content-centering\/?$/);
  await expect(guidelines).toHaveAttribute("aria-current", "true");
  await expect(current).toHaveText("Content centering");
  await expect(nav.getByRole("link", { name: "Components" })).toHaveCount(0);
  await page.getByRole("link", { name: "Next page: Page width" }).click();
  await expect(current).toHaveText("Page width");
  await nav.getByRole("link", { name: "Colors" }).click();
  await expect(page).toHaveURL(/\/docs\/colors\/?$/);
  await page.reload();
  await expect(guidelines).toHaveAttribute("aria-current", "true");
  await expect(current).toHaveText("Colors");
  await library.click();
  await expect(current).toHaveText("Components");
  await expect(nav.getByRole("link", { name: "Tree View", exact: true })).toBeInViewport();
  await page.goBack();
  await expect(current).toHaveText("Colors");
  await page.goForward();
  await expect(library).toHaveAttribute("aria-current", "true");

  const search = page.getByRole("button", { name: "Search documentation" });
  await expect(search).toHaveAttribute("data-docs-search-ready", "true");
  await search.click();
  const dialog = page.getByRole("dialog", { name: "Search documentation" });
  await dialog.getByRole("combobox").fill("content centering");
  await dialog.getByRole("option").filter({ hasText: "Content centering" }).click();
  await expect(current).toHaveText("Content centering");
  await expect(guidelines).toHaveAttribute("aria-current", "true");
});

test("sidebar width changes the comparison while the reading column stays centered", async ({ page }) => {
  await page.setViewportSize({ width: 1276, height: 800 });
  await page.goto(centering);
  await expectCentered(page);
  const slider = page.getByRole("slider", { name: "Sidebar width" });
  const examples = page.getByRole("figure");
  const offsets = () => examples.evaluateAll(figures => figures.map(figure => {
    const frame = figure.querySelector(".centering-demo__window")!;
    const screen = frame.getBoundingClientRect();
    const column = figure.querySelector(".centering-demo__column")!.getBoundingClientRect();
    const offset = column.x + column.width / 2 - screen.x - screen.width / 2;
    // Scale by the drawing area, excluding the browser frame's border.
    return Math.round(offset / frame.clientWidth * 1440);
  }));

  await expect(slider).toHaveAttribute("aria-valuenow", "288");
  await expect(examples.last()).toContainText("144 px too far right");
  await expect.poll(offsets).toEqual([0, 144]);
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", "360 pixels");
  await expect(examples.last()).toContainText("180 px too far right");
  await expect.poll(offsets).toEqual([0, 180]);
  await slider.press("Home");
  await expect.poll(offsets).toEqual([0, 0]);
  await slider.press("ArrowRight");
  await expect(examples.last()).toContainText("4 px too far right");
  await page.getByRole("button", { name: "Collapse navigation" }).click();
  await expectCentered(page);
  await page.getByRole("button", { name: "Expand navigation" }).click();
  await expectCentered(page);
});

test("the mobile drawer switches sections and the examples stack without overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/docs");
  const open = page.getByRole("button", { name: "Open menu" });
  const drawer = page.getByRole("navigation", { name: "Mobile navigation" });
  await open.click();
  await drawer.getByRole("link", { name: "Guidelines" }).click();
  await expect(page.getByRole("heading", { name: "Content centering" })).toBeVisible();
  await expect(open).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-kappa-theme", "dark");
  const [first, second] = await page.getByRole("figure").evaluateAll(nodes =>
    nodes.map(node => node.getBoundingClientRect()));
  expect(second.top).toBeGreaterThan(first.bottom);
  await expectCentered(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await open.click();
  await expect(drawer.getByRole("link", { name: "Guidelines" })).toHaveAttribute("aria-current", "true");
  await drawer.getByRole("link", { name: "Library" }).click();
  await expect(page).toHaveURL(/\/docs\/components\/?$/);
  await expect(open).toHaveAttribute("aria-expanded", "false");
});

test("the agent skill and Markdown index expose the layout rule without slider state", async ({ request }) => {
  const skill = await (await request.get("/skills/kappa-ui/SKILL.md")).text();
  const index = await (await request.get("/llms.txt")).text();
  expect(skill).toContain(centering + ".md");
  expect(index).toContain("## Guidelines");
  for (const slug of ["content-centering", "page-width", "spacing", "responsive-layouts", "typography"]) {
    const path = `/docs/guidelines/${slug}.md`;
    expect(index).toContain(path);
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const markdown = await response.text();
    expect(markdown).toContain("How to check");
    expect(markdown).not.toContain("Screen center ·");
    if (slug === "content-centering") {
      expect(markdown).toContain("center of the screen");
      expect(markdown).toContain('content-alignment="shell"');
    }
  }
});
