import { onMounted, provide, ref, type InjectionKey, type Ref } from "vue";

export const dotMatrixProjectIconsKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol("dot-matrix-project-icons");

function useLayoutOption(name: string) {
  const value = ref(false);
  const key = `kappa-paneled-workspace-${name}`;
  onMounted(() => {
    try { value.value = localStorage.getItem(key) === "true"; } catch { /* Use the default without storage. */ }
  });
  function setValue(next: boolean) {
    value.value = next;
    try { localStorage.setItem(key, String(next)); } catch { /* Keep the in-memory choice. */ }
  }
  return [value, setValue] as const;
}

export function usePaneledWorkspaceLayout() {
  const [insetHeader, setStoredInsetHeader] = useLayoutOption("inset-header");
  const [centeredSearch, setCenteredSearch] = useLayoutOption("centered-search");
  const [smartResize, setSmartResize] = useLayoutOption("smart-resize");
  const [showSnapGuide, setShowSnapGuide] = useLayoutOption("snap-guide");
  const [logoSidebarToggle, setLogoSidebarToggle] = useLayoutOption("logo-sidebar-toggle");
  const [sidebarSearch, setSidebarSearch] = useLayoutOption("sidebar-search");
  const [homeChatToolbar, setHomeChatToolbar] = useLayoutOption("home-chat-toolbar");
  const [dotMatrixProjectIcons, setDotMatrixProjectIcons] = useLayoutOption("dot-matrix-project-icons");
  const [indentProjectShortcuts, setIndentProjectShortcuts] = useLayoutOption("indent-project-shortcuts");
  provide(dotMatrixProjectIconsKey, dotMatrixProjectIcons);
  const [projectGuide, setProjectGuide] = useLayoutOption("project-guide");
  const [projectHeadingLink, setProjectHeadingLink] = useLayoutOption("project-heading-link");
  const [collapsibleProjects, setCollapsibleProjects] = useLayoutOption("collapsible-projects");
  const [projectsSection, setProjectsSection] = useLayoutOption("projects-section");
  const [singleProjectsRow, setSingleProjectsRow] = useLayoutOption("single-projects-row");
  const [compactShowMore, setCompactShowMore] = useLayoutOption("compact-show-more");
  const [viewAllProjects, setViewAllProjects] = useLayoutOption("view-all-projects");
  const [pinnedSection, setPinnedSection] = useLayoutOption("pinned-section");
  return { logoSidebarToggle, setLogoSidebarToggle, smartResize, setSmartResize, showSnapGuide, setShowSnapGuide, insetHeader, setStoredInsetHeader, centeredSearch, setCenteredSearch, sidebarSearch, setSidebarSearch, homeChatToolbar, setHomeChatToolbar, dotMatrixProjectIcons, setDotMatrixProjectIcons, indentProjectShortcuts, setIndentProjectShortcuts, projectGuide, setProjectGuide, projectHeadingLink, setProjectHeadingLink, collapsibleProjects, setCollapsibleProjects, projectsSection, setProjectsSection, singleProjectsRow, setSingleProjectsRow, compactShowMore, setCompactShowMore, viewAllProjects, setViewAllProjects, pinnedSection, setPinnedSection };
}
