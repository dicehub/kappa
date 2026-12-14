import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/docs/components/sidebar');
});

async function checkNamespaceMenu(page: Page, root: Locator) {
  const toggle = root.locator('.sidebar-demo__topbar [data-slot="sidebar-trigger"]');
  for (const collapsed of [false, true]) {
    if (collapsed) await toggle.click();
    const trigger = root.getByRole('button', { name: 'Namespace: Engineering', exact: true });
    await trigger.click();
    const menu = page.getByRole('menu', { name: 'Namespace: Engineering', exact: true });
    await expect(menu).toHaveAttribute('data-side', 'bottom');
    await expect(menu).toBeInViewport();
    await expect.poll(async () => {
      const button = await trigger.boundingBox();
      const popup = await menu.boundingBox();
      return button && popup ? popup.y - button.y - button.height : -Infinity;
    }).toBeGreaterThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
  await toggle.click();
  await expect(root.locator('.sidebar-demo__layout')).toHaveAttribute('data-state', 'expanded');
}

async function checkProfileMenu(page: Page, root: Locator) {
  let trigger = root.getByRole('button', { name: 'Profile: Casey Rivera', exact: true });
  await trigger.click();
  let menu = page.getByRole('menu', { name: 'Profile: Casey Rivera', exact: true });
  await expect(menu).toHaveAttribute('data-side', 'top');
  await expect(menu).toBeInViewport();
  await expect.poll(async () => {
    const button = await trigger.boundingBox();
    const popup = await menu.boundingBox();
    return button && popup ? popup.y + popup.height - button.y : Infinity;
  }).toBeLessThanOrEqual(0);
  async function selected(name: string) {
    const item = menu.getByRole('menuitemradio', { name, exact: true });
    await expect(item).toHaveAttribute('aria-checked', 'true');
    const indicator = item.locator('[data-slot="dropdown-radio-item-indicator"]');
    await expect(indicator).toBeVisible();
    await expect(indicator.locator('svg path')).toHaveAttribute('d', 'm3 8.25 3 3 7-7');
    const bounds = (await item.boundingBox())!;
    const check = (await indicator.boundingBox())!;
    expect(bounds.x + bounds.width - check.x - check.width).toBeCloseTo(8, 0);
  }
  await selected('Casey Rivera');
  await expect(menu.getByRole('menuitemradio', { name: 'Jordan Lee', exact: true }).locator('[data-slot="dropdown-radio-item-indicator"]')).toBeHidden();
  const menuId = (await menu.getAttribute('id'))!;
  await menu.getByRole('menuitemradio', { name: 'Jordan Lee', exact: true }).click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  trigger = root.getByRole('button', { name: 'Profile: Jordan Lee', exact: true });
  await expect(trigger).toBeFocused();
  const closed = page.locator(`[id="${menuId}"]`);
  await expect(closed).toHaveAttribute('inert', '');
  await closed.evaluate(el => new Promise<void>(resolve => requestAnimationFrame(() => {
    (el as HTMLElement).focus();
    resolve();
  })));
  await expect(trigger).toBeFocused();
  await trigger.click();
  menu = page.getByRole('menu', { name: 'Profile: Jordan Lee', exact: true });
  await selected('Jordan Lee');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
}

for (const name of ['preview', 'namespace-selector', 'profile-selector']) {
  test(`${name} positions sidebar menus and marks the active profile`, async ({ page }) => {
    const root = page.locator(`[data-sidebar-demo="${name}"]`);
    await expect.poll(() => root.evaluate(el => el.closest('astro-island')?.hasAttribute('ssr'))).toBe(false);
    await root.scrollIntoViewIfNeeded();
    if (name !== 'profile-selector') {
      await test.step('Namespace opens below in both sidebar states', () => checkNamespaceMenu(page, root));
    }
    await test.step('Profile opens above with a trailing checkmark', () => checkProfileMenu(page, root));
  });
}
