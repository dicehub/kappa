import { expect, type Locator, type Page, test } from "@playwright/test";
import { expectNoArkLink, expectCompositionTree } from "./helpers/component-docs";

const demo = (page: Page, variant: string) =>
  page.locator(`[data-toolbar-demo="${variant}"]`);

const waitForHydration = async (container: Locator) => {
  await expect
    .poll(() =>
      container.evaluate((element) => {
        const island = element.closest("astro-island");
        return island ? !island.hasAttribute("ssr") : true;
      }),
    )
    .toBe(true);
};

test.describe("Toolbar documentation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/docs/components/toolbar");
  });

  test("renders the preview, composition, imports, and page TOC", async ({ page }) => {
    await expectNoArkLink(page);
    await expectCompositionTree(page, "toolbar", "Toolbar.Root");

    await expect(page.getByRole("heading", { level: 1, name: "Toolbar" })).toBeVisible();
    await expect(page.getByText("Planned documentation")).toHaveCount(0);
    await expect(demo(page, "preview").getByRole("toolbar", { name: "Record tools" })).toBeVisible();
    await expect(
      page
        .locator('pre[data-language="typescript"]')
        .filter({ hasText: 'from "@dicehub/kappa/components/toolbar"' }),
    ).toHaveCount(1);
    await expect(page.locator('pre:has-text("../../../kappa/src")')).toHaveCount(0);
    await expect(page.locator("pre").filter({ hasText: "<style scoped>" })).toHaveCount(0);
    await expect(page.locator('[data-composition-tree="toolbar"]')).toContainText("Toolbar.Root");

    await expect(page.getByRole("complementary", { name: "On this page" }).getByRole("link")).toHaveText([
      "Installation",
      "Barrel",
      "Granular",
      "Usage",
      "Composition",
      "Examples",
      "Select",
      "Combobox",
      "Input shorthand",
      "Input group",
      "Sizes",
      "Button actions",
      "Links",
      "Accessible labels",
      "Accessibility",
      "Keyboard support",
      "API Reference",
      "Toolbar.Root",
      "Parts",
      "Keyboard",
      "Data attributes",
      "Exports",
    ]);

    await test.step("centers the leading search icon and input text on the same line", () => checkSearchAlignment(page));
    await test.step("fills the toolbar inner height with buttons", () => checkButtonHeight(page));
  });

  for (const theme of ["light", "dark"] as const) {
    test(`keeps field hover quiet and action dividers visible in ${theme} mode`, async ({ page }) => {
      const toolbar = demo(page, "preview").getByRole("toolbar");
      await toolbar.evaluate((root, mode) => root.setAttribute("data-kappa-theme", mode), theme);
      const field = toolbar.getByRole("group", { name: "Search records" });
      const search = field.getByRole("textbox");
      const filter = toolbar.getByRole("button", { name: "Filter" });
      const settings = toolbar.getByRole("button", { name: "Settings" });
      const divider = await toolbar.evaluate((root) => getComputedStyle(root).borderInlineStartColor);
      const hoverColor = await toolbar.evaluate((root) => {
        const probe = document.createElement("span");
        probe.style.color = getComputedStyle(root).getPropertyValue("--kappa-toolbar-button-hover");
        return probe.style.color;
      });

      await search.hover();
      await expect(field).toHaveCSS("border-top-width", "0px");
      await expect(field).not.toHaveCSS("border-start-start-radius", "0px");
      await expect(field).toHaveCSS("box-shadow", "none");
      for (const action of [filter, settings]) {
        await expect(action).toHaveCSS("border-inline-start", `1px solid ${divider}`);
        await action.hover();
        await expect(action).toHaveCSS("background-color", hoverColor);
        await expect(action).toHaveCSS("border-inline-start-color", divider);
      }
      await expect(filter).toHaveCSS("border-radius", "0px");
      await expect(settings).not.toHaveCSS("border-end-end-radius", "0px");
      await search.focus();
      await expect(field).toHaveCSS("outline-style", "solid");
      await expect(field).not.toHaveCSS("outline-color", "rgba(0, 0, 0, 0)");
    });
  }

  test("fits the combobox and size examples on a narrow screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const toolbar = demo(page, "combobox").getByRole("toolbar");
    const field = toolbar.getByRole("combobox");
    const action = toolbar.getByRole("button", { name: "Status settings" });
    const fieldBox = (await field.boundingBox())!;
    const actionBox = (await action.boundingBox())!;
    expect(fieldBox.x + fieldBox.width).toBeCloseTo(actionBox.x, 0);

    const sizes = await demo(page, "sizes").getByRole("toolbar").all();
    for (const root of [toolbar, ...sizes]) {
      const box = (await root.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(360);
    }
  });

  async function checkSearchAlignment(page: Page) {
    const toolbar = demo(page, "preview").getByRole("toolbar");
    const root = (await toolbar.boundingBox())!;
    const icon = (await toolbar.getByRole("group").locator("svg").boundingBox())!;
    const input = toolbar.getByRole("textbox");
    const field = (await input.boundingBox())!;
    const padding = await input.evaluate((el) => parseFloat(getComputedStyle(el).paddingInlineStart));
    expect(icon.y + icon.height / 2).toBeCloseTo(field.y + field.height / 2, 1);
    expect(icon.x - root.x).toBeCloseTo(8, 1);
    expect(field.x + padding - icon.x - icon.width).toBeCloseTo(8, 1);
  }

  test("aligns the selected value with the adjacent action label", async ({ page }) => {
    const toolbar = demo(page, "select").getByRole("toolbar");
    const filter = toolbar.getByRole("button", { name: "Filter" });
    const sort = toolbar.getByRole("combobox", { name: "Sort records" });
    await waitForHydration(toolbar);
    await page.evaluate(() => document.fonts.ready);
    const textTop = (label: Locator) => label.evaluate((el) => {
      const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode()!;
      const range = document.createRange();
      range.selectNodeContents(text);
      return range.getBoundingClientRect().top;
    });

    for (const zoom of ["1", "1.125"]) {
      await toolbar.evaluate((root, level) => { root.style.zoom = level; }, zoom);
      expect(await textTop(sort.getByText("Name", { exact: true }))).toBeCloseTo(
        await textTop(filter.getByText("Filter", { exact: true })), 1,
      );
      const actionWeight = await filter.evaluate((el) => getComputedStyle(el).fontWeight);
      await expect(sort).toHaveCSS("font-weight", actionWeight);
    }
  });

  test("distinguishes pointer-down and invalid keyboard focus", async ({ page }) => {
    const toolbar = demo(page, "input-shorthand").getByRole("toolbar");
    const filter = toolbar.getByRole("button", { name: "Filter" });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await filter.hover();
    const hover = await filter.evaluate((el) => getComputedStyle(el).backgroundColor);
    const bounds = await filter.boundingBox();
    await page.mouse.down();
    await expect(filter).not.toHaveCSS("background-color", hover);
    expect(await filter.boundingBox()).toEqual(bounds);
    await page.mouse.up();

    const input = toolbar.getByRole("textbox");
    await input.evaluate((el) => el.setAttribute("aria-invalid", "true"));
    await input.focus();
    await expect(input).toHaveCSS("outline-style", "solid");
    await expect(input).not.toHaveCSS("box-shadow", "none");
  });

  test("draws one divider per join in a right-to-left popup toolbar", async ({ page }) => {
    for (const variant of ["select", "combobox"]) {
      const toolbar = demo(page, variant).getByRole("toolbar");
      if (variant === "select") {
        await toolbar.evaluate((root) => root.setAttribute("dir", "rtl"));
      } else {
        await toolbar.evaluate((root) => { root.parentElement!.style.direction = "rtl"; });
      }
      const popup = toolbar.locator(":scope > *").nth(1);
      await expect(popup).toHaveCSS("border-right-width", "1px");
      await expect(popup).toHaveCSS("border-left-width", "0px");
      const last = toolbar.getByRole("button").last();
      await expect(last).toHaveCSS("border-right-width", "1px");
      await expect(last).not.toHaveCSS("border-top-left-radius", "0px");
    }
  });

  test("supports Select, Combobox, Input Group, sizes, and links", async ({ page }) => {
    const preview = demo(page, "preview");
    const search = preview.getByRole("textbox", { name: "Search records" });
    await search.fill("edge case");
    await expect(search).toHaveValue("edge case");

    const select = demo(page, "select");
    await waitForHydration(select);
    const selectTrigger = select.getByRole("combobox", { name: "Sort records" });
    await selectTrigger.click();
    const options = page.getByRole("option");
    await expect(options).toHaveCount(3);
    for (const option of await options.all()) {
      const label = option.locator('[data-part="item-text"]');
      expect(await label.evaluate((el) => el.clientWidth >= el.scrollWidth)).toBe(true);
    }
    await page.getByRole("option", { name: "Created date" }).click();
    await expect(selectTrigger).toContainText("Created date");
    await expect(selectTrigger).toBeFocused();

    const combobox = demo(page, "combobox");
    await waitForHydration(combobox);
    const comboboxInput = combobox.getByRole("combobox", { name: "Filter status" });
    await comboboxInput.fill("Pa");
    await expect(page.getByRole("option", { name: "Paused" })).toBeVisible();
    await comboboxInput.press("ArrowDown");
    await comboboxInput.press("Enter");
    await expect(comboboxInput).toHaveValue("Paused");

    const inputGroup = demo(page, "input-group");
    await expect(inputGroup.getByRole("textbox", { name: "Site subdomain" })).toBeVisible();
    await expect(inputGroup.getByText(".example.com")).toBeVisible();

    await expect(demo(page, "sizes").getByRole("toolbar")).toHaveCount(4);

    const links = demo(page, "links");
    await expect(links.getByRole("link", { name: "Button docs" })).toHaveAttribute(
      "href",
      "/docs/components/button",
    );
  });

  async function checkButtonHeight(page: Page) {
    const toolbar = demo(page, "preview").getByRole("toolbar", { name: "Record tools" });
    const measurements = await toolbar.evaluate((root) => {
      const rootRect = root.getBoundingClientRect();
      const rootStyle = getComputedStyle(root);
      const innerHeight =
        rootRect.height -
        Number.parseFloat(rootStyle.borderTopWidth) -
        Number.parseFloat(rootStyle.borderBottomWidth);

      return Array.from(root.querySelectorAll("button")).map((button) => ({
        height: button.getBoundingClientRect().height,
        innerHeight,
      }));
    });

    expect(measurements.length).toBeGreaterThan(0);
    for (const measurement of measurements) {
      expect(measurement.height).toBeCloseTo(measurement.innerHeight, 1);
    }
  }

  test("uses roving focus and preserves native input editing keys", async ({ page }) => {
    const preview = demo(page, "preview");
    const toolbar = preview.getByRole("toolbar", { name: "Record tools" });
    const controls = toolbar.locator("input, button");
    await expect(controls.first()).toHaveAttribute("tabindex", "0");
    await expect(controls.nth(1)).toHaveAttribute("tabindex", "-1");

    await controls.first().focus();
    await controls.first().press("ArrowRight");
    await expect(controls.nth(1)).toBeFocused();
    await controls.nth(1).press("End");
    await expect(controls.nth(2)).toBeFocused();

    const input = controls.first();
    await input.fill("search term");
    await input.focus();
    await input.press("Home");
    await expect(input).toBeFocused();
  });

  test("updates the single tab stop when focus enters by pointer", async ({ page }) => {
    const toolbar = demo(page, "preview").getByRole("toolbar", { name: "Record tools" });
    const controls = toolbar.locator("input, button");
    await controls.nth(1).click();
    await expect(controls.nth(1)).toBeFocused();
    await expect(toolbar.locator('[tabindex="0"]')).toHaveCount(1);
    await expect(controls.nth(1)).toHaveAttribute("tabindex", "0");
    await expect(controls.first()).toHaveAttribute("tabindex", "-1");
  });

  test("preserves RTL text editing and native select/range arrows", async ({ page }) => {
    const preview = demo(page, "preview");
    await waitForHydration(preview);
    const toolbar = preview.getByRole("toolbar", { name: "Record tools" });
    await toolbar.evaluate((root) => {
      root.setAttribute("dir", "rtl");
      const input = document.createElement("input");
      input.type = "text";
      input.value = "אבג";
      input.setAttribute("data-toolbar-rtl-input", "");
      root.append(input);
    });
    const rtlInput = toolbar.locator("[data-toolbar-rtl-input]");
    await rtlInput.focus();
    await rtlInput.evaluate((element) => (element as HTMLInputElement).setSelectionRange(0, 0));
    await rtlInput.press("ArrowLeft");
    await expect(rtlInput).toBeFocused();

    await toolbar.evaluate((root) => {
      const select = document.createElement("select");
      select.setAttribute("data-toolbar-select", "");
      select.innerHTML = "<option>One</option><option>Two</option>";
      root.append(select);
    });
    const select = toolbar.locator("[data-toolbar-select]");
    await select.focus();
    await select.press("ArrowDown");
    await expect(select).toHaveValue("Two");
    await toolbar.evaluate((root) => {
      const range = document.createElement("input");
      range.type = "range";
      range.min = "0";
      range.max = "10";
      range.value = "5";
      range.setAttribute("data-toolbar-range", "");
      root.append(range);
    });
    const range = toolbar.locator("[data-toolbar-range]");
    await range.focus();
    await range.press("ArrowRight");
    await expect(range).toHaveValue("4");
  });
});
