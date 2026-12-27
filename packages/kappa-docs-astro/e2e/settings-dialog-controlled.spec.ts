import { expect, test } from "@playwright/test";

test("keeps the parent picker, sidebar, search and mobile menu in sync", async ({ page }) => {
  await page.goto("/docs/components/settings-dialog");
  const example = page.locator("#controlled-navigation astro-island:not([ssr])");
  const picker = example.getByRole("combobox", { name: "Page to open" });
  const trigger = example.getByRole("button", { name: "Simulation settings" });
  const dialog = page.getByRole("dialog", { name: "Settings", exact: true });
  const logs = dialog.getByRole("checkbox", { name: "Keep solver logs" });
  const email = dialog.getByRole("checkbox", { name: "Email me when a run fails" });

  await expect(picker).toHaveValue("alerts");
  await trigger.click();
  await expect(email).not.toBeChecked();
  await email.press("Space");
  const navigation = dialog.getByRole("navigation", { name: "Settings pages" });
  await navigation.getByRole("button", { name: "Run defaults" }).click();
  await expect(logs).toBeChecked();
  await logs.press("Space");
  await dialog.getByRole("combobox", { name: "Search settings" }).fill("email");
  await dialog.getByRole("option", { name: /Notifications/ }).click();
  await expect(navigation.getByRole("button", { name: "Notifications" })).toHaveAttribute("aria-current", "page");
  await expect(email).toBeChecked();

  await page.setViewportSize({ width: 390, height: 720 });
  await expect(navigation).toBeHidden();
  await dialog.getByRole("button", { name: "Notifications" }).click();
  await dialog.getByRole("menuitem", { name: "Run defaults" }).click();
  await expect(logs).not.toBeChecked();
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await expect(dialog).toBeHidden();
  await expect(picker).toHaveValue("runs");

  await picker.selectOption({ label: "Notifications" });
  await trigger.click();
  await expect(email).toBeChecked();
  await email.press("Space");
  await expect(email).not.toBeChecked();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(email).toBeChecked();
});
