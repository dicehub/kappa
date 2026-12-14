import { expect, test } from "@playwright/test";

test.describe("Ark UI documentation links", () => {
  test("renders both Command Palette primitive references", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/command-palette");

    const references = page.locator(".docs-page-header__links");
    const combobox = references.getByRole("link", {
      name: "View Ark UI Combobox documentation",
    });
    const dialog = references.getByRole("link", {
      name: "View Ark UI Dialog documentation",
    });

    await expect(references).toBeVisible();
    await expect(references.getByRole("link")).toHaveCount(2);
    await expect(combobox).toHaveAttribute(
      "href",
      "https://ark-ui.com/docs/components/combobox",
    );
    await expect(combobox).toContainText("Combobox behavior");
    await expect(dialog).toHaveAttribute(
      "href",
      "https://ark-ui.com/docs/components/dialog",
    );
    await expect(dialog).toContainText("Dialog behavior");
    await expect(references.locator('svg[aria-hidden="true"]')).toHaveCount(2);
    await expect(combobox).toHaveCSS("border-top-width", "1px");
    const transitionDurationMs = await combobox.evaluate(
      (element) => Number.parseFloat(getComputedStyle(element).transitionDuration) * 1_000,
    );
    expect(transitionDurationMs).toBeLessThanOrEqual(0.01);
  });

  test("a missing component page returns 404 without an Ark UI reference", async ({ page }) => {
    const response = await page.goto("/docs/components/code");
    expect(response?.status()).toBe(404);
    await expect(page.locator('.docs-page-header__title-row a[href*="ark-ui.com"]')).toHaveCount(0);
  });
});
