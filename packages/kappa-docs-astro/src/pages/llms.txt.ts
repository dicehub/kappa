import type { APIRoute } from "astro";
import { guidelineLinks, navGroups, placeholderPages, primaryNav, type NavGroup, type NavLink } from "../data/docs-nav";
import { htmlPathToMarkdownPath } from "../lib/markdown-route-paths";

const startHere: NavLink[] = [
  {
    label: "Kappa UI agent skill",
    href: "/skills/kappa-ui/SKILL.md",
    description: "Choose components for a screen, check their public imports, and adapt a Vue example.",
  },
  {
    label: "Build a dashboard",
    href: "/docs/blocks/appshell.md#paneled-workspace",
    description: "Start with the Paneled Workspace example for navigation, search, and a detail panel.",
  },
  {
    label: "Build a projects page",
    href: "/docs/blocks/resource-list.md#complete",
    description: "Use ResourceListLayout for the header, actions, and toolbar. Put the projects table in the default slot.",
  },
];

const placeholders = new Set(placeholderPages.map(page => page.href));
const sections: NavGroup[] = [
  { label: "Start here", links: startHere },
  ...[{ label: "Guides", links: primaryNav }, { label: "Guidelines", links: guidelineLinks }, ...navGroups].map(group => ({
    label: group.label,
    links: group.links.flatMap(link => {
      const href = htmlPathToMarkdownPath(link.href);
      return href && !placeholders.has(link.href) ? [{ ...link, href }] : [];
    }),
  })),
];

export const GET: APIRoute = ({ url }) => {
  const index = ["# Kappa UI", "> Vue 3 components and application layouts from `@dicehub/kappa`."];
  for (const { label, links } of sections) {
    if (!links.length) continue;
    const entries = links.map(link =>
      `- [${link.label}](${new URL(link.href, url)}): ${link.description}`
    );
    index.push(`## ${label}\n\n${entries.join("\n")}`);
  }
  return new Response(`${index.join("\n\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
