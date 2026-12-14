import { expect, test, type Page } from "@playwright/test";

// Report metadata failures without preventing the component's own checks.
const check = expect.configure({ soft: true });

export async function expectCompositionTree(page: Page, treeName: string, rootPart: string) {
  await test.step(`Part hierarchy for ${treeName}`, async () => {
    const composition = page.locator(`#composition [data-composition-tree="${treeName}"]`);
    await Promise.all([
      check(composition).toBeVisible(),
      check(composition.locator("figcaption")).toHaveText("Typical part hierarchy"),
      check(composition.locator('pre[data-language="plaintext"]')).toContainText(rootPart),
      check(composition.locator("code")).toContainText(/├──|└──/),
    ]);
  });
}

export async function expectArkLink(page: Page, primitive: string) {
  await test.step(`Ark UI reference for ${primitive}`, async () => {
    const link = page
      .locator(".docs-page-header__title-row")
      .getByRole("link", { name: "View Ark UI documentation" });
    await Promise.all([
      check(link).toHaveCount(1),
      check(link).toHaveAttribute("href", `https://ark-ui.com/docs/components/${primitive}`),
      check(link).toHaveAttribute("target", "_blank"),
      check(link).toHaveAttribute("rel", "noopener noreferrer"),
      check(link.locator("svg")).toHaveAttribute("aria-hidden", "true"),
      check(link.locator("svg")).toHaveAttribute("focusable", "false"),
    ]);
  });
}

export async function expectNoArkLink(page: Page) {
  await test.step("Header has no unrelated Ark UI reference", async () => {
    const header = page.locator(".docs-page-header__title-row");
    await check(header).toHaveCount(1);
    await check(header.locator('a[href*="ark-ui.com"]')).toHaveCount(0);
  });
}
