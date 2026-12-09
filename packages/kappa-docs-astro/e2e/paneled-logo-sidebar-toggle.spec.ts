import { expect, test } from "@playwright/test";

for (const inset of [false, true]) {
  test(`logo sidebar toggle works with the ${inset ? "inset" : "standard"} header`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/examples/appshell/paneled-workspace?view=Recents");
    const flags = page.getByRole("button", { name: "Feature flags" });
    const option = page.getByRole("menuitemcheckbox", { name: "Logo sidebar toggle" });
    const home = page.getByRole("link", { name: "dicehub home" });
    const open = page.getByRole("button", { name: "Open sidebar", exact: true });
    const close = page.getByRole("button", { name: "Close sidebar", exact: true });
    const nav = page.getByRole("navigation", { name: "Paneled workspace navigation" });
    await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
    await flags.click();
    if (inset) {
      await page.getByRole("menuitemcheckbox", { name: "Inset header" }).click();
      await flags.click();
    }
    await expect(option).not.toBeChecked();
    await option.click();
    await page.reload();
    await expect(close).toBeVisible();
    await expect(home).toBeVisible();
    const handle = page.getByRole("separator", { name: "Resize sidebar" });
    await handle.press("ArrowRight");
    const width = await nav.evaluate(el => el.getBoundingClientRect().width);
    const box = (await close.boundingBox())!;
    const logo = (await home.boundingBox())!;
    const glyph = page.locator(".paneled-brand-toggle .kappa-dicehub-logo--glyph");
    const glyphCenter = () => glyph.evaluate(el => {
      const { x, width } = el.getBoundingClientRect();
      return x + width / 2;
    });
    const brandPosition = await glyphCenter();
    expect(box.x).toBeGreaterThan(logo.x + logo.width);
    expect(Math.abs(logo.y + logo.height / 2 - box.y - box.height / 2)).toBeLessThan(1);
    await close.hover();
    const chevron = close.locator(".paneled-brand-toggle__chevron");
    await expect(chevron).toHaveCSS("opacity", "1");
    await page.mouse.move(900, 50);
    await expect(chevron).toHaveCSS("opacity", "0");
    await close.click();
    await page.mouse.move(900, 50);
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await expect(home).toHaveCount(0);
    const surface = open.locator(".paneled-brand-toggle__surface");
    await expect(glyph).toHaveCSS("opacity", "1");
    expect(await glyphCenter()).toBeCloseTo(brandPosition, 1);
    await page.mouse.move(brandPosition, logo.y + logo.height + 80);
    await expect(surface).toHaveCSS("opacity", "0");
    await open.hover();
    await expect(surface).toHaveCSS("opacity", "1");
    await expect(glyph).toHaveCSS("opacity", "0");
    await expect(page.getByRole("tooltip", { name: "Open sidebar" })).toBeVisible();
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await page.mouse.down();
    await expect(open.locator("svg")).toHaveCSS("scale", "0.875");
    await page.mouse.move(900, 50);
    await page.mouse.up();
    await expect(glyph).toHaveCSS("opacity", "1");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(open).toBeFocused();
    await expect(surface).toHaveCSS("opacity", "1");
    await open.press("Enter");
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await expect(close).toBeFocused();
    expect(await glyphCenter()).toBeCloseTo(brandPosition, 1);
    await expect.poll(() => nav.evaluate(el => el.getBoundingClientRect().width)).toBe(width);
    await expect(page).toHaveURL(/view=Recents$/);
    await home.click();
    await expect(page).toHaveURL(/view=Dashboard$/);

    await page.setViewportSize({ width: 390, height: 844 });
    await open.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.setViewportSize({ width: 1440, height: 900 });
    await flags.click();
    await expect(option).toBeChecked();
    await option.click();
    await expect(page.getByRole("button", { name: "Collapse sidebar", exact: true })).toBeVisible();
  });
}
