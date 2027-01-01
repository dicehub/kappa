import { guidelineLinks, navGroups, primaryNav, type NavLink } from "../data/docs-nav.ts";

const normalizePath = (pathname: string) =>
  (pathname.split(/[?#]/, 1)[0] ?? "/").replace(/\/+$/, "") || "/";

export const docsPageSequences: NavLink[][] = [
  primaryNav.filter((link) => !navGroups.some((group) => group.label === link.label)),
  ...navGroups.map((group) => [
    ...primaryNav.filter((link) => link.label === group.label),
    ...group.links,
  ]),
  guidelineLinks,
];

export function getAdjacentDocsPages(pathname: string): {
  next?: NavLink;
  previous?: NavLink;
} {
  const normalizedPath = normalizePath(pathname);
  const sequence = docsPageSequences.find((links) =>
    links.some((link) => normalizePath(link.href) === normalizedPath),
  );
  if (!sequence) return {};

  const currentIndex = sequence.findIndex(
    (link) => normalizePath(link.href) === normalizedPath,
  );

  return {
    previous: sequence[currentIndex - 1],
    next: sequence[currentIndex + 1],
  };
}
