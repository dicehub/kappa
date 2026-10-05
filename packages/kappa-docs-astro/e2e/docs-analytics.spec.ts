import { expect, test, type BrowserContext } from "@playwright/test";
import { analyticsEnv } from "./analytics-fixture";

type PageView = { url: string; title: string; referrer: string; website: string };
const trackerOrigin = new URL(analyticsEnv.PUBLIC_UMAMI_SCRIPT_URL).origin;

const stubTracker = async (context: BrowserContext) => {
  const pageviews: PageView[] = [];
  const requests: string[] = [];
  await context.route(`${trackerOrigin}/**`, async (route) => {
    requests.push(route.request().url());
    if (new URL(route.request().url()).pathname === "/script.js") {
      return route.fulfill({
        contentType: "application/javascript",
        body: `
          const website = document.currentScript.dataset.websiteId;
          window.umami = {
            track: update => fetch("${trackerOrigin}/api/send", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(update({ website }))
            })
          };
        `,
      });
    }
    if (route.request().method() === "OPTIONS") {
      return route.fulfill({
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }
    pageviews.push(route.request().postDataJSON());
    return route.fulfill({ contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: "{}" });
  });
  return { pageviews, requests };
};

for (const hostname of ["kappa-ui.com", "www.kappa-ui.com"]) {
  test(`tracks completed navigation once on ${hostname}, including Back and Forward`, async ({ context, page, baseURL }) => {
    const { pageviews, requests } = await stubTracker(context);
    const origin = `https://${hostname}`;
    await context.route(`${origin}/**`, async (route) => {
      const url = new URL(route.request().url());
      const response = await context.request.get(`${baseURL}${url.pathname}${url.search}`);
      await route.fulfill({ response });
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${origin}/docs?source=test#home`);
    await expect(page.locator("#kappa-analytics")).toHaveAttribute("src", analyticsEnv.PUBLIC_UMAMI_SCRIPT_URL);
    await expect(page.locator("#kappa-analytics")).toHaveAttribute("data-website-id", analyticsEnv.PUBLIC_UMAMI_WEBSITE_ID);
    await expect.poll(() => pageviews.length).toBe(1);
    await page.locator(".docs-sidebar-panel--desktop").getByRole("link", { name: "Contributing", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Contributing" })).toBeVisible();
    await expect.poll(() => pageviews.length).toBe(2);
    await page.goBack();
    await expect(page).toHaveURL(`${origin}/docs?source=test#home`);
    await expect.poll(() => pageviews.length).toBe(3);
    await page.goForward();
    await expect(page.getByRole("heading", { level: 1, name: "Contributing" })).toBeVisible();
    await expect.poll(() => pageviews.length).toBe(4);

    await page.getByRole("complementary", { name: "On this page" }).getByRole("link", { name: "Verify", exact: true }).click();
    await expect(page).toHaveURL(/#verify$/);
    await page.evaluate(() => document.dispatchEvent(new Event("astro:page-load")));
    await page.waitForLoadState("networkidle");
    expect(pageviews).toHaveLength(4);
    expect(requests.filter((url) => url.endsWith("/script.js"))).toHaveLength(1);
    expect(pageviews.every((view) => view.website === analyticsEnv.PUBLIC_UMAMI_WEBSITE_ID)).toBe(true);
    expect(pageviews.map((view) => view.title)).toEqual(["Kappa", "Kappa / Contributing", "Kappa", "Kappa / Contributing"]);
    expect(pageviews.map((view) => view.url)).toEqual([
      `${origin}/docs`,
      `${origin}/docs/contributing`,
      `${origin}/docs`,
      `${origin}/docs/contributing`,
    ]);
    expect(pageviews.map((view) => view.referrer)).toEqual([
      "",
      `${origin}/docs`,
      `${origin}/docs/contributing`,
      `${origin}/docs`,
    ]);
  });
}

for (const preview of [false, true]) {
  test(`does not track ${preview ? "preview" : "local"} visits`, async ({ context, page, baseURL }) => {
    const { pageviews, requests } = await stubTracker(context);
    const origin = preview ? "https://preview.dicehub-kappa-ui.pages.dev" : baseURL!;
    if (preview) {
      await context.route(`${origin}/**`, async (route) => {
        const url = new URL(route.request().url());
        const response = await context.request.get(`${baseURL}${url.pathname}${url.search}`);
        await route.fulfill({ response });
      });
    }
    await page.goto(`${origin}/docs`);
    await expect(page.locator(".docs-app")).toHaveAttribute("data-shell-ready", "true");
    await page.evaluate(() => document.dispatchEvent(new Event("astro:page-load")));
    await page.waitForLoadState("networkidle");
    expect(pageviews).toHaveLength(0);
    expect(requests).toHaveLength(0);
    await expect(page.locator("#kappa-analytics")).toHaveCount(0);
  });
}
