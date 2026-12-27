import { expect, test, type Page } from "@playwright/test";

const path = "/examples/appshell/paneled-workspace";
const projectFlags = "smart-resize,dot-matrix-project-icons,indent-project-shortcuts,project-heading-link,collapsible-projects,projects-section";
const dashboard = `${path}?flags=${projectFlags}&view=Dashboard`;
const trigger = (page: Page) => page.getByRole("button", { name: "Feature flags", exact: true });
const option = (page: Page, name: string) => page.getByRole("menuitemcheckbox", { name, exact: true });

async function open(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

async function toggle(page: Page, name: string) {
  await trigger(page).click();
  await option(page, name).click();
}

test.use({ viewport: { width: 1440, height: 1000 }, contextOptions: { reducedMotion: "reduce" } });

test("a copied Dashboard link restores the selected flags in a fresh browser", async ({ page, browser }) => {
  await open(page, `${path}?view=Dashboard`);
  const flags = ["Smart sidebar resizing", "Dot-matrix project icons", "Indent project shortcuts",
    "Clickable Projects heading", "Collapsible projects", "Projects section header"];
  for (const name of flags) await toggle(page, name);
  await expect(page).toHaveURL(dashboard);

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  try {
    const recipient = await context.newPage();
    await open(recipient, page.url());
    const nav = recipient.getByRole("navigation", { name: "Paneled workspace navigation" });
    await expect(nav.getByRole("button", { name: "Projects section", exact: true })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Helicopter", exact: true }).locator("svg")).toBeVisible();
    await trigger(recipient).click();
    for (const name of flags) await expect(option(recipient, name)).toBeChecked();
    await expect(recipient.getByRole("menuitemcheckbox", { checked: true })).toHaveCount(flags.length);
  } finally {
    await context.close();
  }
});

test("shared flags replace saved preferences for the visit and keep dependent choices", async ({ page }) => {
  await open(page, `${path}?view=Dashboard`);
  await toggle(page, "Inset header");
  await open(page, `${path}?view=Dashboard&flags=unknown,indent-project-shortcuts,indent-project-shortcuts`);
  await expect(page).toHaveURL(`${path}?flags=indent-project-shortcuts&view=Dashboard`);
  await trigger(page).click();
  await expect(option(page, "Inset header")).not.toBeChecked();
  await expect(option(page, "Indent project shortcuts")).toHaveCount(0);
  await option(page, "Dot-matrix project icons").click();
  await trigger(page).click();
  await expect(option(page, "Indent project shortcuts")).toBeChecked();
  await option(page, "Dot-matrix project icons").click();
  await open(page, `${path}?view=Dashboard&flags=smart-resize`);
  await toggle(page, "Smart sidebar resizing");
  await expect(page).toHaveURL(`${path}?flags=&view=Dashboard`);
  await page.reload();
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await trigger(page).click();
  await expect(page.getByRole("menuitemcheckbox", { checked: true })).toHaveCount(0);
  await open(page, `${path}?view=Dashboard`);
  await expect(page).toHaveURL(`${path}?flags=inset-header&view=Dashboard`);
  await trigger(page).click();
  await expect(option(page, "Inset header")).toBeChecked();
});

test("flag changes replace only the current entry and propagate to project and profile links", async ({ page }) => {
  const start = `${path}?view=Dashboard&source=demo#preview`;
  await open(page, start);
  const helicopter = page.getByRole("link", { name: "Helicopter", exact: true });
  await helicopter.click();
  await expect(page).toHaveURL(`${path}?view=Helicopter&source=demo&project=HC-02#preview`);
  await toggle(page, "Smart sidebar resizing");
  await toggle(page, "Inset header");
  const prefix = "?flags=inset-header,smart-resize&view=";
  const project = `${path}${prefix}Helicopter&source=demo&project=HC-02#preview`;
  await expect(page).toHaveURL(project);
  const nav = page.getByRole("navigation", { name: "Paneled workspace navigation" });
  await expect(nav.getByRole("link", { name: "Members", exact: true })).toHaveAttribute("href", `${prefix}Members&project=HC-02`);
  const profile = page.getByRole("link", { name: "Profile: Alex Morgan" });
  await expect(profile).toHaveAttribute("href", `${path}${prefix}Profile`);
  await profile.click();
  await expect(page.getByRole("menuitem", { name: "Preferences" })).toHaveAttribute("href", `${path}${prefix}Settings`);
  await page.keyboard.press("Escape");
  await page.goBack();
  const empty = `${path}?flags=&view=Dashboard&source=demo#preview`;
  await expect(page).toHaveURL(empty);
  await trigger(page).click();
  await expect(option(page, "Inset header")).not.toBeChecked();
  await page.keyboard.press("Escape");
  await expect(helicopter).toHaveAttribute("href", "?flags=&view=Helicopter&project=HC-02");
  const newTab = await page.context().newPage();
  await open(newTab, await helicopter.evaluate(link => (link as HTMLAnchorElement).href));
  await trigger(newTab).click();
  await expect(newTab.getByRole("menuitemcheckbox", { checked: true })).toHaveCount(0);
  await newTab.close();
  await page.reload();
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page).toHaveURL(empty);
  await page.goForward();
  await expect(page).toHaveURL(project);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await trigger(page).click();
  await expect(option(page, "Inset header")).toBeChecked();
  await expect(option(page, "Smart sidebar resizing")).toBeChecked();
});

test("the embedded example leaves the documentation address alone", async ({ page }) => {
  const docs = "/docs/blocks/appshell?flags=smart-resize#paneled-workspace";
  await page.goto(docs);
  const example = page.locator('[data-block-example="paneled-workspace"]');
  await expect(example.locator("astro-island[ssr]")).toHaveCount(0);
  await example.getByRole("button", { name: "Feature flags", exact: true }).click();
  await expect(option(page, "Smart sidebar resizing")).not.toBeChecked();
  await option(page, "Inset header").click();
  await expect(page).toHaveURL(docs);
  await expect(example.getByRole("link", { name: "Profile: Alex Morgan" })).toHaveAttribute("href", `${path}?flags=inset-header&view=Profile`);
});

test("all feature flags survive an expired chat bookmark and mobile navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const allFlags = [
    "inset-header", "centered-search", "smart-resize", "snap-guide", "logo-sidebar-toggle",
    "sidebar-search", "home-chat-toolbar", "dot-matrix-project-icons", "indent-project-shortcuts",
    "project-guide", "project-heading-link", "collapsible-projects", "projects-section",
    "single-projects-row", "compact-show-more", "view-all-projects", "pinned-section",
  ].join(",");
  await open(page, `${path}?view=Chat&thread=expired&flags=${allFlags}`);
  await expect(page).toHaveURL(`${path}?flags=${allFlags}&view=Dashboard`);
  await trigger(page).click();
  await expect(page.getByRole("menuitemcheckbox", { checked: true })).toHaveCount(17);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Open sidebar", exact: true }).click();
  await page.getByRole("link", { name: "Recents", exact: true }).click();
  await expect(page).toHaveURL(`${path}?flags=${allFlags}&view=Recents`);
});
