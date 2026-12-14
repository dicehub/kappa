import type { Page } from "@playwright/test";
import { test, expect, visitConsumer } from "./fixtures";

async function readForm(page: Page): Promise<[string, string][]> {
  await page.getByRole("button", { name: "Read form" }).click();
  return JSON.parse((await page.getByLabel("Form entries").textContent())!);
}

test("rejected controlled changes emit events but preserve native state and form values", async ({ page }) => {
  await visitConsumer(page, "/test-consumer/checkbox");
  const events = page.getByLabel("Public events");
  const initialEntries = await readForm(page);
  async function pressAndCheckEvent(name: string, expected: string) {
    const offset = (await events.textContent())!.length;
    await page.getByRole("checkbox", { name, exact: true }).focus();
    await page.keyboard.press("Space");
    await expect.poll(async () => (await events.textContent())!.slice(offset)).toContain(expected);
  }

  for (const state of [false, true, "indeterminate"]) {
    await test.step(`Rejected ${state}`, async () => {
      const input = page.getByRole("checkbox", { name: `Rejected ${state}`, exact: true });
      await expect(input).toHaveJSProperty("checked", state === true);
      await expect(input).toHaveJSProperty("indeterminate", state === "indeterminate");
      await pressAndCheckEvent(`Rejected ${state}`, `${state}:${state !== true}`);
      await expect(input).toHaveJSProperty("checked", state === true);
      await expect(input).toHaveJSProperty("indeterminate", state === "indeterminate");
      const entries = await readForm(page);
      expect(entries).toEqual(initialEntries);
      expect(entries.some(([key]) => key === `state-${state}`)).toBe(state === true);
    });
  }

  for (const [name, event] of [["Rejected provider", "provider:true"], ["Rejected group", 'group:["group-value"]']]) {
    await test.step(name, async () => {
      await pressAndCheckEvent(name, event);
      await expect(page.getByRole("checkbox", { name, exact: true })).not.toBeChecked();
      const entries = await readForm(page);
      expect(entries).toEqual(initialEntries);
      expect(entries.map(([key]) => key)).not.toContain("provider");
      expect(await page.getByLabel("Form entries").textContent()).not.toContain("group-value");
    });
  }
});

test("accepted controlled changes update native state and form values", async ({ page }) => {
  await visitConsumer(page, "/test-consumer/checkbox");
  const accepted = [
    ["Accepted change", "accepted", "accepted"],
    ["Accepted provider", "accepted-provider", "accepted-provider"],
    ["Accepted group", "accepted-group", "accepted-group-value"],
  ] as const;
  for (const [label, name] of accepted) {
    await test.step(label, async () => {
      const input = page.getByRole("checkbox", { name: label, exact: true });
      await expect(input).not.toBeChecked();
      await input.focus();
      await page.keyboard.press("Space");
      await expect(input).toBeChecked();
      if (name === "accepted") {
        await expect(page.getByLabel("Accepted value")).toHaveText("true");
        expect(await readForm(page)).toContainEqual(["accepted", "accepted"]);
      }
    });
  }
  const entries = await readForm(page);
  for (const [, name, value] of accepted) expect(entries).toContainEqual([name, value]);
});
