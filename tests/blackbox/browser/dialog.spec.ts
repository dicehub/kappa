import { test, expect, visitConsumer } from "./fixtures";

test("Dialog retains its custom close slot when DialogLayout is used in the same consumer", async ({ page }) => {
  await visitConsumer(page, "/test-consumer/dialog");
  await page.getByRole("button", { name: "Open dialog", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Original dialog" })).toBeVisible();
  await page.getByRole("button", { name: "Custom close", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Open dialog", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Open layout", exact: true }).click();
  await expect(page.getByLabel("Layout open")).toHaveText("true");
  await expect(page.getByRole("dialog", { name: "Layout dialog" })).toContainText("Layout content");
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByLabel("Layout open")).toHaveText("false");
});

test("SettingsDialog lets a parent confirm navigation and handles unavailable pages", async ({ page }) => {
  await visitConsumer(page, "/test-consumer/dialog");
  const trigger = page.getByRole("button", { name: "Open settings" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Team settings" });
  const search = dialog.getByRole("combobox", { name: "Find a page" });
  await expect(search).toBeFocused();
  await expect(dialog.getByText("Vega team")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close Overview" })).toBeVisible();
  await expect(dialog.getByText("Viewing Overview")).toBeVisible();
  await search.fill("Members");
  await dialog.getByRole("option", { name: /Members/ }).click();
  const confirm = dialog.getByRole("button", { name: "Go to members" });
  await expect(confirm).toBeVisible();
  await expect(dialog.getByText("Viewing Overview")).toBeVisible();
  await confirm.press("Enter");
  await expect(dialog.getByRole("region", { name: "Members", exact: true })).toBeFocused();
  await expect(dialog.getByText("Viewing Members")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close Members" })).toBeVisible();
  await dialog.getByRole("button", { name: "Leave team" }).press("Enter");
  await expect(dialog.getByRole("region", { name: "No settings available" })).toBeFocused();
  await expect(dialog.getByRole("status")).toContainText("No team selected");
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("SettingsDialog distinguishes mobile branches and defers navigation until the parent confirms", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await visitConsumer(page, "/test-consumer/dialog");
  await page.getByRole("button", { name: "Environment settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  const staging = { name: "Staging / API keys", exact: true };
  const production = { name: "Production / API keys", exact: true };
  await dialog.getByRole("button", staging).click();
  await expect(dialog.getByRole("menuitem", staging)).toBeVisible();
  await dialog.getByRole("menuitem", production).click();
  const confirm = dialog.getByRole("button", { name: "Open production-keys" });
  await expect(confirm).toBeVisible();
  await expect(dialog.getByText("Viewing staging-keys")).toBeVisible();
  await confirm.click();
  await expect(dialog.getByRole("button", production)).toBeVisible();
  await expect(dialog.getByText("Viewing production-keys")).toBeVisible();
  await dialog.getByRole("button", { name: "Reset selection" }).click();
  await expect(dialog.getByRole("button", staging)).toBeVisible();
  await expect(dialog.getByText("Viewing staging-keys")).toBeVisible();
});

test("SettingsDialog clears search and reveals a page selected while closed when kept mounted", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 560 });
  await visitConsumer(page, "/test-consumer/dialog");
  const trigger = page.getByRole("button", { name: "Environment settings" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  const search = dialog.getByRole("combobox", { name: "Search settings" });
  const last = dialog.getByRole("navigation").getByRole("button", { name: "Project 20" });
  await expect(dialog.getByRole("button", { name: "Close settings" })).toBeVisible();
  await expect(last).toBeVisible();
  await expect(last).not.toBeInViewport();
  await search.fill("unknown");
  await expect(dialog.getByText("No matching settings")).toBeVisible();
  await search.press("Escape");
  await expect(search).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Select last project" }).click();
  await trigger.click();
  await expect(search).toHaveValue("");
  await expect(last).toHaveAttribute("aria-current", "page");
  await expect(last).toBeInViewport({ ratio: 1 });
});

test("SettingsDialog defaults to compact and can expand without resetting the page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await visitConsumer(page, "/test-consumer/dialog");
  await page.getByRole("button", { name: "Open settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Team settings" });
  await expect(dialog).toBeVisible();
  const compact = { width: 1024, height: 704 };
  expect(await dialog.boundingBox()).toMatchObject(compact);
  await dialog.getByRole("button", { name: "Members", exact: true }).click();
  await dialog.getByRole("button", { name: "Go to members" }).click();
  await dialog.getByRole("button", { name: "Expand settings" }).click();
  expect(await dialog.boundingBox()).toMatchObject({ width: 1376, height: 836 });
  await expect(dialog.getByText("Viewing Members")).toBeVisible();
  await dialog.getByRole("button", { name: "Use compact layout" }).click();
  expect(await dialog.boundingBox()).toMatchObject(compact);
  await expect(dialog.getByText("Viewing Members")).toBeVisible();
});
