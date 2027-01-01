import { expect, test, type Page } from "@playwright/test";
import { expectArkLink, expectCompositionTree } from "./helpers/component-docs";

const route = "/docs/components/settings-dialog";
const settings = (page: Page) => page.getByRole("dialog", { name: "Settings", exact: true });

async function openSettings(page: Page, name = "Compact settings") {
  const trigger = page.locator("astro-island:not([ssr])").getByRole("button", { name, exact: true });
  await trigger.click();
  await expect(settings(page)).toBeVisible();
  return trigger;
}

async function editName(page: Page, name: string) {
  const profile = settings(page).getByRole("region", { name: "Profile", exact: true });
  const edit = profile.getByRole("button", { name: "Edit name" });
  await edit.click();
  const editor = page.getByRole("dialog", { name: "Edit full name" });
  await editor.getByRole("textbox").fill(name);
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(edit).toBeFocused();
  await expect(profile.getByText(name, { exact: true })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto(route);
});

test("documents the public import, composition and accessible dialog primitive", async ({ page, request }) => {
  await expectArkLink(page, "dialog");
  await expectCompositionTree(page, "settingsDialog", "SettingsDialog.Root");
  await expect(page.getByRole("heading", { name: "Settings Dialog", level: 1 })).toBeVisible();
  const response = await request.get(route + ".md");
  expect(response.ok()).toBe(true);
  const markdown = await response.text();
  expect(markdown).toContain("@dicehub/kappa/components/settings-dialog");
  expect(markdown).toContain("SettingsDialog.Row");
});

test("keeps edits across settings pages and discards them on close", async ({ page }) => {
  const trigger = await openSettings(page);
  const dialog = settings(page);
  const navigation = dialog.getByRole("navigation", { name: "Settings pages" });
  await expect(navigation.getByRole("region", { name: "Settings pages" })).toHaveCount(0);
  const workspace = navigation.getByRole("group", { name: "Workspace" });
  const checkpoints = dialog.getByRole("checkbox", { name: "Save checkpoints" });
  const close = dialog.getByRole("button", { name: "Close settings" });
  await expect(dialog.getByRole("combobox", { name: "Search settings" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();
  await expect(checkpoints).toBeChecked();
  await checkpoints.press("Space");
  await expect(checkpoints).not.toBeChecked();
  await workspace.getByRole("button", { name: "Resource limits" }).click();
  await expect(dialog.getByText("Active vCPUs")).toBeVisible();
  await workspace.getByRole("button", { name: "Project access" }).click();
  await expect(workspace.getByRole("button", { name: "Single sign-on" })).toBeDisabled();
  await workspace.getByRole("button", { name: "Permissions" }).click();
  await expect(dialog.getByRole("heading", { level: 2, name: "Permissions" })).toBeVisible();
  await workspace.getByRole("button", { name: "Run defaults" }).click();
  await expect(checkpoints).not.toBeChecked();
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(checkpoints).toBeChecked();
});

test("updates the maximum cost and keeps only saved changes when reopened", async ({ page }) => {
  const trigger = await openSettings(page);
  const dialog = settings(page);
  const limit = dialog.getByRole("combobox", { name: "Time limit" });
  const cost = dialog.getByRole("status", { name: "Maximum cost" });
  const checkpoints = dialog.getByRole("checkbox", { name: "Save checkpoints" });
  await expect(cost).toHaveText("$4.80");
  await dialog.getByRole("radio", { name: "32", exact: true }).click();
  await expect(cost).toHaveText("$9.60");
  await dialog.getByRole("radio", { name: "16", exact: true }).click();
  await expect(cost).toHaveText("$4.80");
  await limit.click();
  await dialog.getByRole("option", { name: "8 hours", exact: true }).click();
  await expect(cost).toHaveText("$9.60");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(limit).toContainText("8 hours");
  await expect(cost).toHaveText("$9.60");
  await checkpoints.press("Space");
  await expect(checkpoints).not.toBeChecked();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(checkpoints).toBeChecked();
  await expect(cost).toHaveText("$9.60");
});

test("search opens a nested page, handles no matches and dismisses only the top layer", async ({ page }) => {
  const trigger = await openSettings(page);
  const dialog = settings(page);
  const search = dialog.getByRole("combobox", { name: "Search settings" });
  await search.fill("API keys");
  const result = dialog.getByRole("option", { name: /API keys/ });
  await expect(result).toBeVisible();
  await expect(search).toHaveAttribute("aria-activedescendant", (await result.getAttribute("id"))!);
  await search.press("Escape");
  await expect(result).toBeHidden();
  await expect(search).not.toHaveAttribute("aria-activedescendant");
  await expect(search).toHaveValue("API keys");
  await search.click();
  await expect(result).toBeVisible();
  await expect(search).toHaveAttribute("aria-activedescendant", (await result.getAttribute("id"))!);
  await search.press("Enter");
  await expect(dialog.getByRole("heading", { level: 2, name: "API keys" })).toBeVisible();
  await expect(dialog.getByRole("region", { name: "API keys", exact: true })).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(dialog.getByRole("button", { name: "Project access" })).toHaveAttribute("aria-expanded", "true");
  await expect(dialog.getByRole("button", { name: "API keys" })).toHaveAttribute("aria-current", "page");
  await dialog.getByRole("button", { name: "Project access" }).click();
  await expect(dialog.getByRole("button", { name: "API keys" })).toBeHidden();
  await search.fill("API keys");
  await dialog.getByRole("option", { name: /API keys/ }).click();
  await expect(dialog.getByRole("button", { name: "API keys" })).toBeInViewport();
  await search.fill("single sign-on");
  const disabled = dialog.getByRole("option", { name: /Single sign-on/ });
  await expect(disabled).toBeDisabled();
  await search.press("Escape");
  await expect(disabled).toBeHidden();
  await search.click();
  await expect(disabled).toBeDisabled();
  await expect(search).not.toHaveAttribute("aria-activedescendant");
  await search.press("Enter");
  await expect(disabled).toBeHidden();
  await expect(search).toHaveValue("single sign-on");
  await expect(dialog.getByRole("heading", { level: 2, name: "API keys" })).toBeVisible();
  await search.clear();
  await expect(search).toHaveValue("");
  await search.fill("ThEmE");
  await dialog.getByRole("option", { name: /Appearance.*Personal/ }).click();
  await expect(dialog.getByRole("combobox", { name: "Theme" })).toBeVisible();
  await search.fill("no-such-setting");
  await expect(dialog.getByText("No matching settings")).toBeVisible();
  await search.press("Escape");
  await expect(dialog.getByText("No matching settings")).toBeHidden();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("keeps keyboard search results in view on a short screen", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 360 });
  await openSettings(page);
  const dialog = settings(page);
  const search = dialog.getByRole("combobox", { name: "Search settings" });
  await search.fill("a");
  const options = dialog.getByRole("option", { disabled: false });
  await expect(options.first()).toHaveAttribute("data-highlighted");
  const count = await options.count();
  for (let index = 1; index < count; index++) await search.press("ArrowDown");
  const last = dialog.getByRole("option", { name: /Notifications/ });
  await expect(last).toHaveAttribute("data-highlighted");
  await expect(last).toBeInViewport({ ratio: 1 });
  await search.press("Enter");
  await expect(dialog.getByRole("heading", { name: "Notifications", level: 2 })).toBeVisible();
});

test("scrolls the long page independently and keeps the selected section on mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 560 });
  await openSettings(page);
  const dialog = settings(page);
  const panel = dialog.getByRole("region", { name: "Run defaults", exact: true });
  const search = dialog.getByRole("combobox", { name: "Search settings" });
  const save = dialog.getByRole("button", { name: "Save changes" });
  expect(await dialog.boundingBox()).toEqual({ x: 88, y: 24, width: 1024, height: 512 });
  const searchBox = await search.boundingBox();
  await expect(save).toBeInViewport({ ratio: 1 });
  const saveBox = await save.boundingBox();
  await panel.focus();
  await page.keyboard.press("End");
  await expect.poll(() => panel.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  expect(await search.boundingBox()).toEqual(searchBox);
  expect(await save.boundingBox()).toEqual(saveBox);
  await expect(dialog.getByRole("button", { name: "Close settings" })).toBeInViewport();
  await dialog.getByRole("button", { name: "Resource limits" }).click();
  await expect(dialog.getByRole("heading", { level: 2, name: "Resource limits" })).toBeInViewport();

  await page.setViewportSize({ width: 390, height: 720 });
  await expect(dialog.getByRole("navigation")).toBeHidden();
  expect(await dialog.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 720 });
  await expect(dialog.getByRole("button", { name: "Resource limits" })).toBeFocused();
  await expect(save).toBeInViewport({ ratio: 1 });
  await search.fill("API keys");
  await dialog.getByRole("option", { name: /API keys/ }).click();
  await dialog.getByRole("button", { name: "Project access / API keys" }).click();
  await dialog.getByRole("menuitem", { name: "Team members" }).click();
  const members = dialog.getByRole("region", { name: "Team members", exact: true });
  await expect(members.getByText("Alex Morgan")).toBeVisible();
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  await page.setViewportSize({ width: 1100, height: 900 });
  await expect(dialog.getByRole("navigation").getByRole("button", { name: "Team members" }))
    .toHaveAttribute("aria-current", "page");
  expect(await dialog.boundingBox()).toEqual({ x: 38, y: 98, width: 1024, height: 704 });
});

test("frames and centers both desktop layouts, fills mobile and shares saved settings", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const desktop = { width: 1920, height: 1080 };
  await page.setViewportSize(desktop);
  const full = await openSettings(page, "Full-screen settings");
  const dialog = settings(page);
  const frame = dialog.locator('[data-slot="settings-dialog-frame"]');
  const save = dialog.getByRole("button", { name: "Save changes" });

  async function expectDesktopLayout() {
    const outer = (await dialog.boundingBox())!;
    await expect(dialog).toHaveCSS("border-width", "1px");
    await expect(frame).toHaveCSS("border-width", "1px");
    expect(await frame.boundingBox()).toEqual({
      x: outer.x + 7, y: outer.y + 7, width: outer.width - 14, height: outer.height - 14,
    });
    const section = dialog.getByRole("region", { name: "Compute" });
    await expect(section).toHaveCSS("border-width", "1px");
    const compute = (await section.boundingBox())!;
    const heading = (await dialog.getByRole("heading", { name: "Run defaults" }).boundingBox())!;
    const reset = (await dialog.getByRole("button", { name: "Reset defaults" }).boundingBox())!;
    const submit = (await save.boundingBox())!;
    expect(compute.x + compute.width / 2).toBeCloseTo(desktop.width / 2, 0);
    expect(heading.x).toBeCloseTo(compute.x, 0);
    expect(reset.x).toBeCloseTo(compute.x, 0);
    expect(submit.x + submit.width).toBeCloseTo(compute.x + compute.width, 0);
  }
  expect(await dialog.boundingBox()).toEqual({ x: 32, y: 32, width: 1856, height: 1016 });
  await expectDesktopLayout();

  const cpus = dialog.getByRole("radio", { name: "32", exact: true });
  await cpus.click();
  await page.setViewportSize({ width: 390, height: 720 });
  await expect(dialog.getByRole("navigation")).toBeHidden();
  expect(await dialog.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 720 });
  await expect(frame).toHaveCSS("border-width", "0px");
  expect(await frame.boundingBox()).toEqual(await dialog.boundingBox());
  await expect(cpus).toBeChecked();
  await expect(save).toBeInViewport({ ratio: 1 });
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(full).toBeFocused();

  await page.setViewportSize(desktop);
  const compact = await openSettings(page);
  expect(await dialog.boundingBox()).toMatchObject({ width: 1024, height: 704 });
  await expectDesktopLayout();
  await expect(cpus).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(compact).toBeFocused();
});

test("keeps the toolbar in view after editing a long name on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openSettings(page);
  const dialog = settings(page);
  const search = dialog.getByRole("combobox", { name: "Search settings" });
  const close = dialog.getByRole("button", { name: "Close settings" });
  await dialog.getByRole("radio", { name: "64", exact: true }).click();
  await dialog.getByRole("combobox", { name: "Time limit" }).click();
  await dialog.getByRole("option", { name: "8 hours", exact: true }).click();
  const cost = dialog.getByRole("status", { name: "Maximum cost" });
  await expect(cost).toHaveText("$38.40");
  await cost.scrollIntoViewIfNeeded();
  await expect(cost).toBeInViewport({ ratio: 1 });
  expect(await cost.evaluate(el => el.clientHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)))).toBe(true);
  await dialog.getByRole("button", { name: "Run defaults" }).click();
  await dialog.getByRole("menuitem", { name: "Profile" }).click();
  const searchBox = await search.boundingBox();
  await editName(page, "Long".repeat(16));
  await expect(close).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole("button", { name: "Save changes" })).toBeInViewport({ ratio: 1 });
  expect(await search.boundingBox()).toEqual(searchBox);
  expect(await dialog.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
  const panel = dialog.getByRole("region", { name: "Profile", exact: true });
  expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("supports a dark surface, editing and a nested confirmation without closing settings", async ({ page }) => {
  await openSettings(page);
  const dialog = settings(page);
  const personal = dialog.getByRole("group", { name: "Personal" });
  const documentTheme = await page.locator("html").evaluate(el => getComputedStyle(el).colorScheme);
  await personal.getByRole("button", { name: "Appearance" }).click();
  await dialog.getByRole("combobox", { name: "Theme" }).click();
  await dialog.getByRole("option", { name: "Dark" }).click();
  await expect(dialog).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("html")).toHaveCSS("color-scheme", documentTheme);
  await personal.getByRole("button", { name: "Profile" }).click();
  await editName(page, "Jordan Lee");
  await dialog.getByRole("button", { name: "Run defaults" }).click();
  const limit = dialog.getByRole("combobox", { name: "Time limit" });
  await limit.press("ArrowDown");
  await expect(dialog.getByRole("option", { name: "8 hours", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(limit).toBeFocused();
  const checkpoints = dialog.getByRole("checkbox", { name: "Save checkpoints" });
  await checkpoints.press("Space");
  await expect(checkpoints).not.toBeChecked();
  const reset = dialog.getByRole("button", { name: "Reset defaults" });
  await reset.click();
  const confirmation = page.getByRole("alertdialog", { name: "Reset run defaults?" });
  await expect(confirmation).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(confirmation).toBeHidden();
  await expect(reset).toBeFocused();
  await expect(checkpoints).not.toBeChecked();
  await reset.click();
  await confirmation.getByRole("button", { name: "Reset defaults" }).click();
  await expect(reset).toBeFocused();
  await expect(checkpoints).toBeChecked();
  await expect(dialog).toHaveCSS("color-scheme", "dark");
  await personal.getByRole("button", { name: "Profile" }).click();
  await expect(dialog.getByText("Jordan Lee")).toBeVisible();
});

test("the uncontrolled example applies defaultValue and labels its row controls", async ({ page }) => {
  await openSettings(page, "Workspace settings");
  const dialog = settings(page);
  await expect(dialog.getByRole("checkbox", { name: "Email me when a run ends" })).toBeChecked();
  await dialog.getByRole("button", { name: "Runs" }).click();
  const units = dialog.getByRole("combobox", { name: "Units" });
  await units.selectOption("Imperial");
  await expect(units).toHaveValue("Imperial");
  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
  await openSettings(page, "Workspace settings");
  await expect(units).toHaveValue("Imperial");
});

test.describe("touch devices", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 720 } });

  test("opens at the page picker and moves from search directly into the selected page", async ({ page }) => {
    await openSettings(page, "Workspace settings");
    const dialog = settings(page);
    await expect(dialog.getByRole("button", { name: "Updates" })).toBeFocused();
    const search = dialog.getByRole("combobox", { name: "Search settings" });
    await search.fill("units");
    await dialog.getByRole("option", { name: /Runs/ }).click();
    await expect(dialog.getByRole("region", { name: "Runs", exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("combobox", { name: "Units" })).toBeFocused();
  });
});
