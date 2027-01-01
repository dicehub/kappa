import { expect, test } from "@playwright/test";

// Exercise the width available to fields when Chromium reserves space for scrollbars.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test("the desktop close button leaves the page scrollbar accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto("/docs/components/settings-dialog");
  // A user stylesheet can require standard-width scrollbars instead of thin tracks.
  await page.addStyleTag({ content: '[role="region"] { scrollbar-width: auto !important; }' });
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  const panel = dialog.getByRole("region", { name: "Run defaults", exact: true });
  const close = dialog.getByRole("button", { name: "Close settings" });

  for (const name of ["Full-screen settings", "Compact settings"]) {
    await page.locator("astro-island:not([ssr])").getByRole("button", { name }).click();
    const closeBox = (await close.boundingBox())!;
    // clientLeft includes the mirrored gutter when the panel reserves both edges.
    const scrollbarStart = await panel.evaluate(el =>
      el.getBoundingClientRect().left + el.clientLeft + el.clientWidth,
    );
    expect(closeBox.x + closeBox.width, name).toBeLessThanOrEqual(scrollbarStart);
    await close.click();
    await expect(dialog).toBeHidden();
  }
});

test("mobile settings keep the toolbar and last field clear of the safe area without a footer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const height = 260;
  const insets = { top: 44, bottom: 34 };
  await page.setViewportSize({ width: 390, height });
  await page.goto("/docs/components/settings-dialog");
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setSafeAreaInsetsOverride", { insets });
  await page.locator("astro-island:not([ssr])").getByRole("button", { name: "Workspace settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  const search = dialog.getByRole("combobox", { name: "Search settings" });
  const close = dialog.getByRole("button", { name: "Close settings" });
  expect((await search.boundingBox())!.y).toBeGreaterThanOrEqual(insets.top);
  expect((await close.boundingBox())!.y).toBeGreaterThanOrEqual(insets.top);
  const panel = dialog.getByRole("region", { name: "Updates", exact: true });
  await panel.press("End");
  const section = panel.getByRole("region", { name: "Notifications" });
  await expect.poll(async () => {
    const box = (await section.boundingBox())!;
    return box.y + box.height;
  }).toBeLessThanOrEqual(height - insets.bottom + 1);
});

test("settings stay centered across sidebar widths and the mobile breakpoint with visible scrollbars", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 560 });
  await page.goto("/docs/components/settings-dialog");
  await page.addStyleTag({ content: '[role="dialog"] { --kappa-settings-dialog-sidebar-width: 13rem; }' });
  await page.locator("astro-island:not([ssr])").getByRole("button", { name: "Compact settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  const section = dialog.getByRole("region", { name: "Compute" });
  const save = dialog.getByRole("button", { name: "Save changes" });
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 560 });
    await expect.poll(async () => {
      const box = (await section.boundingBox())!;
      const button = (await save.boundingBox())!;
      return Math.max(
        Math.abs(box.x + box.width / 2 - width / 2),
        Math.abs(box.x + box.width - button.x - button.width),
      );
    }).toBeLessThan(1);
    await expect(save).toBeInViewport({ ratio: 1 });
  }
});

test("full-screen settings align on short screens and keep the background locked on resize", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto("/docs/components/settings-dialog");
  await page.locator("astro-island:not([ssr])").getByRole("button", { name: "Full-screen settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  const compute = (await dialog.getByRole("region", { name: "Compute" }).boundingBox())!;
  const save = (await dialog.getByRole("button", { name: "Save changes" }).boundingBox())!;
  expect(save.x + save.width).toBeCloseTo(compute.x + compute.width, 0);
  await expect(page.locator("body")).toHaveCSS("overflow-y", "hidden");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(dialog).toHaveCSS("height", "836px");
  await expect(page.locator("body")).toHaveCSS("overflow-y", "hidden");
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).not.toHaveCSS("overflow-y", "hidden");
});
