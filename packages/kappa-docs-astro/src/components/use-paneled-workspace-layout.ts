import { computed, provide, ref, type InjectionKey, type Ref } from "vue";

export const dotMatrixProjectIconsKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol("dot-matrix-project-icons");

const storageKey = (name: string) => `kappa-paneled-workspace-${name}`;

export function usePaneledWorkspaceLayout() {
  const options = new Map<string, Ref<boolean>>();
  const includeEmptyList = ref(false);
  let initialized = false;

  function useLayoutOption(name: string) {
    const value = ref(false);
    options.set(name, value);
    function setValue(next: boolean) {
      includeEmptyList.value = true;
      value.value = next;
      try { localStorage.setItem(storageKey(name), String(next)); } catch { /* Keep the in-memory choice. */ }
    }
    return [value, setValue] as const;
  }

  function restore(raw: string | null) {
    // Only a first visit without a shared selection inherits browser preferences.
    const useSaved = raw === null && !initialized;
    initialized = true;
    // Back can reach an initially empty layout after a later page saved new choices.
    if (raw !== null) includeEmptyList.value = true;
    const enabled = new Set(raw?.split(","));
    for (const [name, option] of options) {
      option.value = enabled.has(name);
      if (useSaved) {
        try { option.value = localStorage.getItem(storageKey(name)) === "true"; } catch { /* Use the default without storage. */ }
      }
    }
  }

  const list = computed(() => {
    const enabled = Array.from(options).filter(([, option]) => option.value).map(([name]) => name);
    // An explicit empty list must also override a recipient's saved choices.
    return enabled.length || includeEmptyList.value ? enabled.join(",") : null;
  });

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
  return { featureFlags: { list, restore }, logoSidebarToggle, setLogoSidebarToggle, smartResize, setSmartResize, showSnapGuide, setShowSnapGuide, insetHeader, setStoredInsetHeader, centeredSearch, setCenteredSearch, sidebarSearch, setSidebarSearch, homeChatToolbar, setHomeChatToolbar, dotMatrixProjectIcons, setDotMatrixProjectIcons, indentProjectShortcuts, setIndentProjectShortcuts, projectGuide, setProjectGuide, projectHeadingLink, setProjectHeadingLink, collapsibleProjects, setCollapsibleProjects, projectsSection, setProjectsSection, singleProjectsRow, setSingleProjectsRow, compactShowMore, setCompactShowMore, viewAllProjects, setViewAllProjects, pinnedSection, setPinnedSection };
}
