import { expect, test } from "@playwright/test";

function luminance(color: string) {
  const [red, green, blue] = color.match(/[\d.]+/g)!.map(Number).map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

test("selected options stay legible in the dialog's local dark theme", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/settings-dialog");
  await page.locator("astro-island:not([ssr])").getByRole("button", { name: "Compact settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  await dialog.getByRole("button", { name: "Appearance" }).click();
  const theme = dialog.getByRole("combobox", { name: "Theme" });
  await theme.click();
  await dialog.getByRole("option", { name: "Dark" }).click();
  await expect(dialog).toHaveCSS("color-scheme", "dark");
  await theme.click();
  await dialog.getByRole("option", { name: "Light" }).hover();
  const selected = dialog.getByRole("option", { name: "Dark", selected: true });
  const foreground = await selected.evaluate(el => getComputedStyle(el).color);
  const background = await dialog.getByRole("listbox").evaluate(el => getComputedStyle(el).backgroundColor);
  const [dark, light] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
  expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
});
