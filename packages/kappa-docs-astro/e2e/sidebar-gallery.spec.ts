import { expect, test } from "@playwright/test";

const examples = [
  ["grouped", "Grouped Navigation", ['collapsible="offcanvas"', "AppShell.Root"]],
  ["collapsible-sections", "Collapsible Sections", ["default-open", "Sidebar.Collapsible"]],
  ["submenus", "Submenus", ["Sidebar.MenuSub", "AppShell.Root"]],
  ["floating-submenus", "Floating Submenus", ['variant="floating"']],
  ["collapsible-submenus", "Collapsible Submenus", ["Sidebar.Collapsible", "Sidebar.CollapsibleContent"]],
  ["dropdown-submenus", "Dropdown Submenus", ["AppShell.Root", "Dropdown.Item"]],
  ["collapsible-icons", "Collapsible Icon Navigation", ["Sidebar.Collapsible", 'variant="workspace"']],
  ["inset-navigation", "Inset Navigation", ['variant="inset"', 'collapsible="icon"']],
  ["minimal-workspace", "Minimal Workspace", ["AppShell.Root", "AppShell.SearchTrigger"]],
] as const;

test("the shell gallery retains existing layouts and publishes complete examples", async ({ page, request }) => {
  await page.goto("/docs/blocks/appshell#minimal-workspace");
  const grouped = page.locator('[data-sidebar-block="grouped"]');
  await expect.poll(() => grouped.evaluate(node => node.closest("astro-island")?.hasAttribute("ssr"))).toBe(false);
  await expect(page.locator("[data-block-example]")).toHaveCount(18);
  for (const id of ["workspace", "workspace-pages", "paneled-workspace", "inbox-navigation", "inset", "floating", "rail"]) {
    await expect(page.locator(`[data-block-example="${id}"]`)).toHaveCount(1);
  }
  for (const removed of ["split", "header"]) {
    await expect(page.locator(`[data-block-example="${removed}"]`)).toHaveCount(0);
  }

  const response = await request.get("/docs/blocks/appshell.md");
  expect(response.ok()).toBe(true);
  const markdown = await response.text();
  for (const [id, title, snippets] of examples) {
    await test.step(title, async () => {
      const example = page.locator(`[data-block-example="${id}"]`);
      await expect(example).toHaveCount(1);
      await expect(example.getByRole("link", { name: /Open full example/ })).toHaveAttribute("href", `/examples/appshell/${id}`);
      const source = example.locator("[data-code-full] code");
      for (const snippet of snippets) await expect(source).toContainText(snippet);
      await expect(source).not.toContainText("<style");
      await expect(source).not.toContainText("style src=");
      await expect(source).not.toContainText("localhost:8080");
      expect(markdown).toContain(title);
    });
  }
});
