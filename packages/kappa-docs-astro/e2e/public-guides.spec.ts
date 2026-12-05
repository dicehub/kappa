import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";

test("agents can find the installable skill and Markdown index from the homepage", async ({ page, request }) => {
  await page.goto("/");
  const skillPath = await page.getByRole("link", { name: "Kappa UI agent skill" }).getAttribute("href");
  expect(skillPath).toBe("/skills/kappa-ui/SKILL.md");
  const skill = await request.get(skillPath!);
  expect(skill.ok()).toBe(true);
  const instructions = await skill.text();
  expect(instructions).toMatch(/^---\nname: kappa-ui\n/);
  expect(instructions).toContain("`@lucide/vue`");

  const manifest = await request.get("/.well-known/agent-skills/index.json");
  expect(manifest.ok()).toBe(true);
  const { skills } = await manifest.json();
  expect(skills).toContainEqual(expect.objectContaining({
    name: "kappa-ui",
    type: "skill-md",
    url: skillPath,
    digest: `sha256:${createHash("sha256").update(await skill.body()).digest("hex")}`,
  }));

  const indexPath = await page.getByRole("link", { name: "Markdown index" }).getAttribute("href");
  expect(indexPath).toBe("/llms.txt");
  await expect(page.locator('head link[rel="alternate"][type="text/markdown"]')).toHaveAttribute("href", "/docs.md");
  await page.goto("/docs/components/table");
  await expect(page.locator('head link[rel~="describedby"][type="text/plain"]')).toHaveAttribute("href", indexPath!);
  await expect(page.locator('head link[rel="alternate"][type="text/markdown"]')).toHaveAttribute("href", "/docs/components/table.md");
});

test("the agent index describes each guide and links to published Markdown and examples", async ({ request }) => {
  const indexPath = "/llms.txt";
  const index = await request.get(indexPath);
  expect(index.ok()).toBe(true);
  expect(index.headers()["content-type"]).toContain("text/plain");
  const catalog = await index.text();
  expect(catalog).toMatch(/^# Kappa UI\b/);
  expect(catalog).toMatch(/^- \[Dialog\].*\): .*modal/im);
  expect(catalog).toMatch(/^- \[Drawer\].*\): .*edge/im);
  expect(catalog).toContain("/docs/blocks/appshell.md#paneled-workspace)");
  expect(catalog).toContain("/docs/blocks/resource-list.md#complete)");

  const links = catalog.split("\n").filter(line => line.startsWith("- ")).map(line => {
    const entry = line.match(/^- \[[^\]]+\]\(([^)]+)\): \S.+$/);
    expect(entry, line).toBeTruthy();
    return new URL(entry![1]!);
  });
  const paths = new Set(links.map(link => link.pathname));
  const skillPath = "/skills/kappa-ui/SKILL.md";
  expect(paths).toContain(skillPath);
  const site = "https://kappa-ui.com";
  const allowedOrigins = [site, new URL(index.url()).origin];
  for (const link of links) expect(allowedOrigins, link.href).toContain(link.origin);

  const instructions = await (await request.get(skillPath)).text();
  for (const match of instructions.matchAll(/\]\(([^)]+)\)/g)) {
    const link = new URL(match[1]!, site + skillPath);
    expect(link.origin, link.href).toBe(site);
    if (link.pathname === indexPath) continue;
    expect(paths).toContain(link.pathname);
    links.push(link);
  }

  for (const path of paths) {
    if (path === skillPath) continue;
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    const markdown = await response.text();
    expect(markdown, path).toMatch(/^# /);
    for (const link of links.filter(link => link.pathname === path && link.hash)) {
      const headings = markdown.split("\n").filter(line => /^#{1,6} /.test(line));
      expect(headings.some(line => line.endsWith(`](${link.hash})`)), link.href).toBe(true);
    }
  }
});

test("installation documents package use without private access instructions", async ({ page, request }) => {
  await page.goto("/docs/installation");
  const article = page.locator(".docs-article");
  await expect(article.getByRole("heading", { name: "Install Package" })).toBeVisible();
  await expect(article.getByRole("heading", { name: "Styles and Theme" })).toBeVisible();
  await expect(article.getByRole("heading", { name: "TypeScript" })).toBeVisible();
  const response = await request.get("/docs/installation.md");
  expect(response.ok()).toBe(true);
  const markdown = await response.text();
  for (const text of [
    "Install Kappa and Vue from npm",
    "pnpm add @dicehub/kappa vue@^3.5.0",
    '@dicehub/kappa/styles/kappa.css',
    '@dicehub/kappa/styles/theme-kappa.css',
    'skipLibCheck',
  ]) expect(markdown).toContain(text);
  for (const text of ["gitlab.dicehub.org", "CI_JOB_TOKEN", "NPM_TOKEN", "playwright install", "codegen:themes", "publication is pending", "/path/to/kappa-ui/"])
    expect(markdown).not.toContain(text);
});

test("changelog keeps initial snapshot entries without commit hashes", async ({ page, request }) => {
  await page.goto("/docs/changelog/all");
  const snapshot = page.locator(".changelog-release").filter({ hasText: "Initial Kappa code snapshot" });
  await expect(snapshot).toHaveCount(1);
  await expect(snapshot.locator(".changelog-entry")).toHaveCount(3);
  await expect(snapshot.locator(".changelog-entry").last()).toContainText("skipLibCheck: true");
  await expect(snapshot.locator(".changelog-entry__hash")).toHaveCount(0);
  await expect(page.locator('a[href*="gitlab.dicehub.org"]')).toHaveCount(0);
  const content = snapshot.locator(".changelog-entry__content").first();
  await expect(content).toBeVisible();
  const widths = await content.evaluate(element => [
    element.getBoundingClientRect().width,
    element.parentElement!.getBoundingClientRect().width,
  ]);
  expect(Math.abs(widths[0]! - widths[1]!)).toBeLessThan(1);
  const response = await request.get("/docs/changelog.md");
  expect(response.ok()).toBe(true);
  const markdown = await response.text();
  expect(markdown).toContain("Initial Kappa code snapshot");
  expect(markdown).toContain("skipLibCheck: true");
  for (const text of ["gitlab.dicehub.org", "skipLibCheck disabled", "GitLab package registry"])
    expect(markdown).not.toContain(text);
});
