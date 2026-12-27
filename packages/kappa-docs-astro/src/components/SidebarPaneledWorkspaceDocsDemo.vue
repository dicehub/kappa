<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { AppShell } from "@dicehub/kappa/blocks/app-shell";
import { WorkspaceSwitcher } from "@dicehub/kappa/blocks/workspace-switcher";
import { namespaceSwitcherAvatarItems } from "../data/workspace-switcher-demo";
import { Sidebar } from "@dicehub/kappa/components/sidebar";
import { Button, ToolbarButton } from "@dicehub/kappa/components/button";
import PaneledWorkspaceBreadcrumbs from "./PaneledWorkspaceBreadcrumbs.vue";
import { Field } from "@dicehub/kappa/components/field";
import { Table } from "@dicehub/kappa/components/table";
import { Badge } from "@dicehub/kappa/components/badge";
import { ActivityFeed } from "@dicehub/kappa/components/activity-feed";
import { Avatar } from "@dicehub/kappa/components/avatar";
import { DicehubLogo, DICEHUB_WORDMARK_PATH, DICEHUB_WORDMARK_VIEWBOX } from "@dicehub/kappa/components/dicehub-logo";
import { CommandPalette } from "@dicehub/kappa/components/command-palette";
import { Kbd, KbdGroup } from "@dicehub/kappa/components/kbd";
import PaneledWorkspaceHeaderControls from "./PaneledWorkspaceHeaderControls.vue";
import PaneledWorkspaceSidebarSearch from "./PaneledWorkspaceSidebarSearch.vue";
import PaneledWorkspaceHelpMenu from "./PaneledWorkspaceHelpMenu.vue";
import { usePaneledSidebarMotion } from "./use-paneled-sidebar-motion";
import PaneledWorkspaceBrandToggle from "./PaneledWorkspaceBrandToggle.vue";
import PaneledWorkspaceFeatureFlags from "./PaneledWorkspaceFeatureFlags.vue";
import PaneledWorkspaceHomeChatToolbar from "./PaneledWorkspaceHomeChatToolbar.vue";
import PaneledWorkspaceComputePages from "./PaneledWorkspaceComputePages.vue";
import PaneledWorkspaceAiChat from "./PaneledWorkspaceAiChat.vue";
import { createWorkspaceNotifications, type WorkspaceNotification } from "./paneled-workspace-notifications";
import { usePaneledWorkspaceChats } from "./paneled-workspace-chat";
import { workspaceCompute, runningJobs, creditAmount, runStatusVariant, type WorkspaceRun } from "./paneled-workspace-compute";
import PaneledWorkspaceProjectPages from "./PaneledWorkspaceProjectPages.vue";
import PaneledWorkspaceProjects from "./PaneledWorkspaceProjects.vue";
import PaneledWorkspaceExplore from "./PaneledWorkspaceExplore.vue";
import PaneledWorkspaceCalculators from "./PaneledWorkspaceCalculators.vue";
import { workspaceCalculatorPages } from "./paneled-workspace-calculators";
import { workspaceTemplateItemPages } from "./paneled-workspace-templates";
import PaneledWorkspaceNavigationViews from "./PaneledWorkspaceNavigationViews.vue";
import PaneledWorkspaceSettingsPages from "./PaneledWorkspaceSettingsPages.vue";
import { settingsPageTitle } from "./paneled-workspace-settings";
import PaneledWorkspaceProjectSwitcher from "./PaneledWorkspaceProjectSwitcher.vue";
import { usePaneledWorkspaceLocation } from "./use-paneled-workspace-location";
import { usePaneledWorkspaceLayout } from "./use-paneled-workspace-layout";
import { usePaneledSearchCenter } from "./use-paneled-search-center";
import { usePaneledWorkspacePins } from "./use-paneled-workspace-pins";
import { limitedWorkspacePages, projectCategories, projectNavigation, workspaceCategories as defaultWorkspaceCategories, workspaceExplorePages, workspaceLinks, workspaceSearchCategories, workspaceUtilityDescriptions } from "./paneled-workspace-navigation";
import { Activity, ArrowUpRight, ChevronsLeft, ChevronsRight, ChevronsUpDown, CirclePlay, Maximize2, Minimize2, Plus, Reply, Sparkles, UsersRound, X } from "@lucide/vue";

const props = withDefaults(defineProps<{ standalone?: boolean }>(), { standalone: false });
const root = ref<HTMLElement>();
const { featureFlags, logoSidebarToggle, setLogoSidebarToggle, smartResize, setSmartResize, showSnapGuide, setShowSnapGuide, insetHeader, setStoredInsetHeader, centeredSearch, setCenteredSearch, sidebarSearch, setSidebarSearch, homeChatToolbar, setHomeChatToolbar, dotMatrixProjectIcons, setDotMatrixProjectIcons, indentProjectShortcuts, setIndentProjectShortcuts, projectGuide, setProjectGuide, projectHeadingLink, setProjectHeadingLink, collapsibleProjects, setCollapsibleProjects, projectsSection, setProjectsSection, singleProjectsRow, setSingleProjectsRow, compactShowMore, setCompactShowMore, viewAllProjects, setViewAllProjects, pinnedSection, setPinnedSection } = usePaneledWorkspaceLayout();
const panelToolbar = ref<HTMLElement>();
const pageContent = ref<HTMLElement>();
usePaneledSearchCenter(panelToolbar, pageContent, computed(() => insetHeader.value && centeredSearch.value));
const { pinnedPages, setPinnedPages } = usePaneledWorkspacePins();
const projectSwitcher = ref<HTMLElement>();
const namespace = ref("Ros.Space");
const { conversations, currentChat, recentChats, selectChat, restoreThread } = usePaneledWorkspaceChats(namespace);
const projectNames = ref<Record<string, string>>({ "Ros.Space": "Aster VTOL", Engineering: "Vega demonstrator", Research: "Orion testbed" });
const { projects: workspaceProjects, view, selectedProject, lastProject, isProjectOverview, navigationContext, hrefForPage: breadcrumbHref, selectPage, readLocation, renameProject } = usePaneledWorkspaceLocation(props.standalone, featureFlags, { currentId: () => currentChat.value.id, restoreThread });
const chatNavigation = ref(false);
const showHomeChatToolbar = computed(() => homeChatToolbar.value && navigationContext.value === "workspace");
watch([homeChatToolbar, navigationContext, namespace], () => { chatNavigation.value = homeChatToolbar.value && view.value === "Chat"; }, { flush: "sync" });
const allProjectsShownInline = ref(false);
const workspaceGroupsOpen = ref<Record<string, boolean>>({});
const workspaceCategories = computed(() => defaultWorkspaceCategories.map(group => {
  if (group.label !== "Projects") return group;
  const headingLink = singleProjectsRow.value || projectHeadingLink.value;
  const collapsible = singleProjectsRow.value || collapsibleProjects.value;
  const viewAllPage = compactShowMore.value && viewAllProjects.value ? group.page : undefined;
  const projects = allProjectsShownInline.value && !viewAllPage ? workspaceProjects.value : workspaceProjects.value.slice(0, 6);
  return {
    ...group, headingLink, collapsible, iconCollapsible: collapsible, singleRow: singleProjectsRow.value,
    pages: [...(headingLink ? [] : ["All projects"]), ...projects.map(project => project.code)],
    remainingCount: workspaceProjects.value.length - projects.length,
    viewAllPage,
    indentProjectShortcuts: dotMatrixProjectIcons.value && indentProjectShortcuts.value && !projectGuide.value,
  };
}));
function showMoreItems(category: string) {
  if (category === "Projects") allProjectsShownInline.value = true;
}
const pageAvatar = (page: string) => workspaceProjects.value.find(project => project.code === page);
const pageLabel = (page: string) => pageAvatar(page)?.name ?? page;
const projectName = computed(() => selectedProject.value?.name ?? projectNames.value[namespace.value]);
const isSettings = computed(() => navigationContext.value === "settings");
const backPage = computed(() => isSettings.value ? "Dashboard" : "All projects");
const backLabel = computed(() => isSettings.value ? "Back to Dashboard" : "Back to Projects");
const chatTitle = computed(() => recentChats.value.find(chat => chat.id === conversations.value.selected)!.label);
const pageTitle = computed(() => view.value === "Chat" ? chatTitle.value : isSettings.value ? settingsPageTitle(view.value) : isProjectOverview.value ? "Applications" : isExplorePage.value ? "Explore" : view.value);
const workspaceOptions = namespaceSwitcherAvatarItems.filter(item => Object.hasOwn(projectNames.value, item.value));
const workspaceMenuOpen = ref(false);
const isExplorePage = computed(() => workspaceExplorePages.includes(view.value));
const isCalculatorPage = computed(() => workspaceCalculatorPages.includes(view.value));
const utilityDescription = computed(() => workspaceUtilityDescriptions[view.value]);
const isLimitedPage = computed(() => isSettings.value || limitedWorkspacePages.includes(view.value) || !!selectedProject.value && view.value === "Settings");
const navigationOpen = ref(true);
const setNavigationOpen = usePaneledSidebarMotion(root, logoSidebarToggle, navigationOpen);
const navigationInitialized = ref(!props.standalone);
let navigationInitFrame = 0;
const mobileOpen = ref(false);
watch([navigationOpen, mobileOpen], () => { workspaceMenuOpen.value = false; });
const filter = ref("");
const stateFilter = ref("All runs");
const searchOpen = ref(false);
let searchOpener: HTMLElement | undefined;
watch(searchOpen, async open => {
  if (open) return;
  await nextTick();
  // A viewport change can replace the opener while the search dialog is open.
  if (searchOpener && !searchOpener.isConnected) root.value?.querySelector<HTMLElement>('[data-paneled-search]')?.focus({ preventScroll: true });
});
const searchQuery = ref("");
const searchKeyboard = ref(false);
const asideOpen = ref(false);
const asideMaximized = ref(false);
const sidePanel = ref<"ai" | "activities">("activities");
const panelTitle = computed(() => sidePanel.value === "ai" ? "AI chat" : "Activities");
const railOnBottom = ref(false);
let railObserver: ResizeObserver | undefined;
const activityList = ref<HTMLElement>();
const activityScrollStart = ref(false);
const activityScrollEnd = ref(false);
function updateActivityScroll() {
  const list = activityList.value;
  activityScrollStart.value = !!list && list.scrollTop > 1;
  activityScrollEnd.value = !!list && list.scrollHeight - list.clientHeight - list.scrollTop > 1;
}
watch(activityList, (list, _previous, cleanup) => {
  if (!list) return;
  const resize = new ResizeObserver(updateActivityScroll);
  resize.observe(list);
  updateActivityScroll();
  cleanup(() => resize.disconnect());
});
const detailOpen = ref(false);
const detailId = ref<string>();
const comment = ref("");
const detailHeading = ref<HTMLElement>();
const asideHeading = ref<HTMLElement>();
let asideOpener: HTMLElement | undefined;
let detailOpener: HTMLElement | undefined;

const computeAccounts = ref(structuredClone(workspaceCompute));
const creditsReady = ref(false);
const compute = computed(() => computeAccounts.value[namespace.value]);
const activeRunCount = computed(() => runningJobs(compute.value.runs).length);
const currentRun = computed(() => compute.value.runs.find(run => run.id === detailId.value));
const runNotes = ref<Record<string, { author: string; text: string }[]>>({});
const currentNotes = computed(() => currentRun.value ? runNotes.value[currentRun.value.id] ?? [] : []);
const events = ref(["Maya updated the rotor mesh quality report.", "Alex completed the inlet reference run.", "Sam requested a review of the heat exchanger results."]);
const notifications = ref(createWorkspaceNotifications(Object.keys(projectNames.value)));
const namespaceNotifications = computed(() => notifications.value.filter(item => item.namespace === namespace.value));
watch(() => events.value.length, updateActivityScroll, { flush: "post" });
type SearchEntry = { label: string; description: string; id?: string; page?: string; namespace?: string };
type SearchGroup = { label: string; items: SearchEntry[] };
const projectSearchPages = computed(() => selectedProject.value ? [...projectNavigation.map(item => item.page), ...projectCategories.flatMap(group => group.pages)] : []);
const navigationSearchGroups = computed<SearchGroup[]>(() => [
  { label: "Your work", items: ["Dashboard", "Recents", ...(!selectedProject.value ? ["Activities", "Simulation runs"] : [])].map(page => ({ label: page, page, description: "" })) },
  { label: "Project", items: projectSearchPages.value.map(page => ({ label: page, page, description: "" })) },
  ...[...workspaceCategories.value, ...workspaceSearchCategories].map(group => ({ label: group.label, items: [...new Set([...('page' in group && group.page ? [group.page] : []), ...group.pages])].map(page => ({ label: pageLabel(page), page, description: "" })) })),
  { label: "Recent simulation runs", items: compute.value.runs.slice(0, 4).map(run => ({ label: run.name, description: `${run.id} · ${run.status}`, id: run.id })) },
  { label: "Workspaces", items: workspaceOptions.map(item => ({ label: item.name, namespace: item.value, description: "" })) },
]);
const searchEntries = computed<SearchEntry[]>(() => [
  ...[...new Set(["Dashboard", "Recents", "Activities", "Simulation runs", "All projects", ...workspaceLinks.map(item => item.page), ...projectSearchPages.value, ...[...workspaceCategories.value, ...workspaceSearchCategories].flatMap(group => group.pages), ...workspaceTemplateItemPages, ...workspaceProjects.value.map(project => project.code)])].map(page => ({ label: pageLabel(page), page, description: "" })),
  ...compute.value.runs.map(run => ({ label: run.name, description: `${run.id} · ${run.status}`, id: run.id })),
  ...workspaceOptions.map(item => ({ label: item.name, namespace: item.value, description: "Workspace" })),
].filter(item => `${item.label} ${item.description}`.toLowerCase().includes(searchQuery.value.trim().toLowerCase())));
const searchGroups = computed<SearchGroup[]>(() => searchQuery.value.trim()
  ? [{ label: "Search results", items: searchEntries.value }].filter(group => group.items.length)
  : navigationSearchGroups.value.filter(group => group.items.length));
const selectableSearchItems = (groups: unknown[]) => (groups as SearchGroup[]).flatMap(group => group.items);
const entryLabel = (item: unknown) => (item as SearchEntry).label;
const entryValue = (item: unknown) => {
  const entry = item as SearchEntry;
  return entry.id ? `run:${entry.id}` : entry.namespace ? `namespace:${entry.namespace}` : `page:${entry.page ?? entry.label}`;
};

function navigateLink(page: string, event: MouseEvent) {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const fromFlyout = event.currentTarget instanceof Element && event.currentTarget.closest("[data-paneled-flyout]");
  const backNavigation = event.currentTarget instanceof Element && event.currentTarget.matches(".paneled-workspace-demo__back")
    ? event.currentTarget.closest(".paneled-workspace-demo__navigation") : null;
  navigate(page, undefined, !!backNavigation);
  if (backNavigation) void nextTick(() => focusWorkspaceNavigation(backNavigation));
  if (fromFlyout) void nextTick(focusPageHeading);
}
function focusPageHeading() {
  const heading = root.value?.querySelector<HTMLElement>(".paneled-workspace-demo__page-content h2, .paneled-ai-chat__title");
  heading?.setAttribute("tabindex", "-1");
  heading?.focus({ preventScroll: true });
}
function restoreRemovedPageFocus(previous: Element | null, wasMobileOpen: boolean) {
  if (wasMobileOpen) return;
  void nextTick(() => {
    if (previous && !previous.isConnected && document.activeElement === document.body) focusPageHeading();
  });
}
function focusWorkspaceNavigation(navigation: Element) {
  const workspace = navigation.querySelector<HTMLElement>('[data-slot="sidebar-sliding-view"][data-value="workspace"]');
  const link = [...workspace?.querySelectorAll<HTMLElement>('a[aria-current="page"]') ?? [],
    workspace?.querySelector<HTMLElement>('.paneled-project-disclosure'),
    workspace?.querySelector<HTMLElement>('[data-paneled-section-title="Projects"]'),
    workspace?.querySelector<HTMLElement>('[aria-label="Projects section"]')]
    .find(target => target?.getClientRects().length);
  link?.focus({ preventScroll: true });
  if (!link || document.activeElement !== link) workspace?.focus({ preventScroll: true });
}
function navigateFromProjectSwitcher(page: string) {
  // The switcher unmounts when leaving a project, so its trigger cannot receive focus.
  const navigation = projectSwitcher.value?.closest('.paneled-workspace-demo__navigation');
  navigate(page);
  if (!selectedProject.value && navigation) void nextTick(() => focusWorkspaceNavigation(navigation));
}
function finishNavigation(keepDrawer = false) {
  detailOpen.value = false;
  if (!keepDrawer) mobileOpen.value = false;
  filter.value = "";
}
function syncLocation() {
  const active = document.activeElement;
  const navigation = active?.closest('.paneled-workspace-demo__navigation') ?? projectSwitcher.value?.closest('.paneled-workspace-demo__navigation') ?? root.value?.querySelector('.paneled-workspace-demo__navigation');
  const restoreWorkspaceFocus = navigation?.querySelector('[data-slot="sidebar-header"]')?.contains(active)
    || active?.closest('.paneled-project-switcher__popover');
  const previousContext = `${navigationContext.value}:${selectedProject.value?.code ?? ""}`;
  const wasMobileOpen = mobileOpen.value;
  readLocation();
  if (view.value === "Chat") { chatNavigation.value = homeChatToolbar.value; asideOpen.value = false; }
  finishNavigation(previousContext !== `${navigationContext.value}:${selectedProject.value?.code ?? ""}`);
  restoreRemovedPageFocus(active, wasMobileOpen);
  if (restoreWorkspaceFocus && navigationContext.value === "workspace" && navigation) void nextTick(() => focusWorkspaceNavigation(navigation));
}
function navigate(page: string, projectCode = selectedProject.value?.code, keepDrawer = false) {
  const previousFocus = document.activeElement;
  const wasMobileOpen = mobileOpen.value;
  const contextChanged = selectPage(page, true, projectCode);
  // Keep the drawer open when entering a context or using its back link.
  finishNavigation(keepDrawer || contextChanged && (navigationContext.value !== "workspace" || page === "All projects"));
  restoreRemovedPageFocus(previousFocus, wasMobileOpen);
}
function changeNamespace(value: string) { namespace.value = value; stateFilter.value = "All runs"; navigate("Dashboard"); mobileOpen.value = false; }
async function openRun(run: WorkspaceRun, event?: Event) {
  detailOpener = event?.currentTarget instanceof HTMLElement ? event.currentTarget : root.value?.querySelector<HTMLElement>(`[data-simulation-run="${run.id}"]`) ?? undefined;
  if (view.value !== "Simulation runs") { stateFilter.value = "All runs"; navigate("Simulation runs"); }
  detailId.value = run.id;
  comment.value = "";
  detailOpen.value = true;
  await nextTick();
  detailHeading.value?.focus({ preventScroll: true });
}
function finalDetailFocus() { return detailOpener?.isConnected && detailOpener.getClientRects().length ? detailOpener : root.value?.querySelector<HTMLElement>('[data-paneled-search]') ?? null; }
function createRun() {
  const number = Math.max(...Object.values(computeAccounts.value).flatMap(account => account.runs.map(run => Number(run.id.slice(4))))) + 1;
  const run: WorkspaceRun = { id: `SIM-${number}`, name: `Untitled simulation run ${number}`, status: "Queued", cpus: 16, elapsed: "—", hourlyCents: 120, costCents: 0 };
  compute.value.runs.unshift(run);
  filter.value = "";
  stateFilter.value = "All runs";
  events.value.unshift(`Ros.Space created simulation run ${run.id}.`);
  mobileOpen.value = false;
  void openRun(run);
}
function cancelRun() {
  if (!currentRun.value || !["Running", "Queued"].includes(currentRun.value.status)) return;
  currentRun.value.status = "Cancelled";
  events.value.unshift(`Simulation run ${currentRun.value.id} was cancelled.`);
  void nextTick(() => detailHeading.value?.focus({ preventScroll: true }));
}
function addComment() { if (currentRun.value && comment.value.trim()) { (runNotes.value[currentRun.value.id] ??= []).push({ author: "Ros.Space", text: comment.value.trim() }); comment.value = ""; } }
function toggleTool(tool: "ai" | "activities", event: Event, open = !asideOpen.value || sidePanel.value !== tool) {
  asideOpener = event.currentTarget as HTMLElement;
  sidePanel.value = tool;
  updateAsideOpen(open);
  if (open) void nextTick(() => asideHeading.value?.focus({ preventScroll: true }));
}
function updateAsideOpen(open: boolean) { asideOpen.value = open; }
function openSidebarChat(id?: number) {
  selectChat(id);
  asideOpen.value = false;
  navigate("Chat");
  void nextTick(focusPageHeading);
}
function finalAsideFocus() { return asideOpener?.isConnected && asideOpener.getClientRects().length ? asideOpener : root.value?.querySelector<HTMLElement>('[data-chat-rail-trigger]') ?? null; }
function openNotification(notification: WorkspaceNotification) { notification.read = true; navigate(notification.page); }
function readAllNotifications() { namespaceNotifications.value.forEach(item => { item.read = true; }); }
function showSearch() { searchOpener = root.value?.querySelector<HTMLElement>('[data-paneled-search]'); searchKeyboard.value = false; searchQuery.value = ""; searchOpen.value = true; }
async function selectSearch(value: unknown) {
  const entry = value as SearchEntry;
  searchOpen.value = false;
  await nextTick();
  mobileOpen.value = false;
  if (entry.id) { const run = compute.value.runs.find(run => run.id === entry.id); if (run) { await openRun(run); detailOpener = root.value?.querySelector<HTMLElement>('[data-paneled-search]') ?? undefined; } }
  else if (entry.namespace) changeNamespace(entry.namespace);
  else navigate(entry.page ?? entry.label);
}
function shortcut(event: KeyboardEvent) {
  const showShortcuts = event.key === "?" && !event.ctrlKey && !event.metaKey && !event.altKey;
  const openSearch = event.key.toLowerCase() === "k" && event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
  if ((!showShortcuts && !openSearch) || event.defaultPrevented || event.repeat || event.isComposing || searchOpen.value) return;
  const target = event.target as HTMLElement | null;
  if (target?.closest('input,textarea,select,[contenteditable="true"],[role="textbox"],[role="dialog"][aria-modal="true"],[role="menu"]')) return;
  if (document.querySelector('[role="dialog"][aria-modal="true"][data-state="open"], [role="menu"][data-state="open"]')) return;
  event.preventDefault();
  event.stopPropagation();
  if (showShortcuts) { navigate("Keyboard shortcuts"); return; }
  root.value?.querySelector<HTMLElement>('[data-paneled-search]')?.focus();
  showSearch();
}
onMounted(async () => {
  creditsReady.value = true;
  if (root.value) {
    railOnBottom.value = root.value.clientWidth < 992;
    railObserver = new ResizeObserver(([entry]) => { railOnBottom.value = entry.contentRect.width < 992; });
    railObserver.observe(root.value);
  }
  if (props.standalone) { syncLocation(); window.addEventListener("keydown", shortcut); window.addEventListener("popstate", syncLocation); }
  await nextTick();
  if (!root.value?.isConnected) return;
  // Finish Vue's initial enter frames before enabling user-triggered slides.
  navigationInitFrame = requestAnimationFrame(() => {
    navigationInitFrame = requestAnimationFrame(() => { navigationInitialized.value = true; });
  });
});
onBeforeUnmount(() => { railObserver?.disconnect(); cancelAnimationFrame(navigationInitFrame); window.removeEventListener("keydown", shortcut); window.removeEventListener("popstate", syncLocation); });
</script>

<template>
  <div ref="root" class="paneled-workspace-demo" data-sidebar-block="paneled-workspace" :data-logo-sidebar-toggle="logoSidebarToggle || undefined" :data-inset-header="insetHeader || undefined" :data-centered-search="insetHeader && centeredSearch || undefined" :data-standalone="props.standalone || undefined" :data-activity="asideOpen || undefined" @keydown="shortcut">
    <AppShell.Root appearance="paneled" bloom hide-desktop-trigger resizable :smart-resize="smartResize" :show-snap-guide="showSnapGuide" :default-width="270" :min-width="200" :max-width="420" :open="navigationOpen" @update:open="setNavigationOpen" v-model:mobile-open="mobileOpen" label="Paneled workspace navigation" :navigation-props="{ class: 'paneled-workspace-demo__navigation' }" class="paneled-workspace-demo__layout">
      <template #toolbar-start="context">
        <PaneledWorkspaceBrandToggle :enabled="logoSidebarToggle && !context.isMobile" :collapsed="context.iconCollapsed">
          <a class="kappa-app-shell__brand kappa-app-shell__brand--wordmark" :href="breadcrumbHref('Dashboard')" aria-label="dicehub home" @click="navigateLink('Dashboard', $event)">
            <DicehubLogo variant="glyph" aria-hidden="true" />
            <svg class="kappa-app-shell__wordmark kappa-dicehub-logo kappa-dicehub-logo--color" :viewBox="DICEHUB_WORDMARK_VIEWBOX" aria-hidden="true" focusable="false">
              <path :d="DICEHUB_WORDMARK_PATH" fill="currentColor" />
            </svg>
          </a>
        </PaneledWorkspaceBrandToggle>
      </template>
      <template v-if="!insetHeader" #toolbar="context">
        <PaneledWorkspaceHeaderControls :namespace="namespace" :project-code="selectedProject?.code" :compute="compute" :credits-ready="creditsReady" :active-run-count="activeRunCount" :notifications="namespaceNotifications" :search-open="searchOpen" :inset-header="insetHeader" :is-mobile="context.isMobile" :sidebar-search="sidebarSearch"
          @search="showSearch" @navigate="navigate" @add-credits="compute.balanceCents += $event" @open-notification="openNotification" @read-all="readAllNotifications" />
      </template>
      <template #header="context">
        <PaneledWorkspaceSidebarSearch v-if="sidebarSearch && !context.isMobile" :collapsed="context.iconCollapsed" :open="searchOpen" @search="showSearch" />
        <Sidebar.MenuButton v-if="navigationContext !== 'workspace'" :href="breadcrumbHref(backPage)" :tooltip="backLabel" :icon="Reply" class="paneled-workspace-demo__back" @click="navigateLink(backPage, $event)">{{ backLabel }}</Sidebar.MenuButton>
        <Sidebar.Separator v-if="navigationContext !== 'workspace'" aria-hidden="true" />
        <div v-if="showHomeChatToolbar || !logoSidebarToggle || !context.iconCollapsed" class="paneled-workspace-demo__context-row" :data-collapsed="context.iconCollapsed || undefined">
          <PaneledWorkspaceHomeChatToolbar v-if="showHomeChatToolbar" v-model="chatNavigation" :is-mobile="context.isMobile" :collapsed="context.iconCollapsed" />
          <p v-else-if="!context.iconCollapsed" class="paneled-workspace-demo__context-label">{{ selectedProject ? "Project" : isSettings ? "Settings" : "Your work" }}</p>
          <Sidebar.Trigger v-if="!context.isMobile && !logoSidebarToggle" class="paneled-workspace-demo__pin"
            :aria-label="navigationOpen ? 'Collapse sidebar' : 'Expand sidebar'">
            <component :is="navigationOpen ? ChevronsLeft : ChevronsRight" aria-hidden="true" />
          </Sidebar.Trigger>
        </div>
        <div v-if="selectedProject" ref="projectSwitcher" class="paneled-workspace-demo__project-switcher" :data-collapsed="context.iconCollapsed || undefined">
          <PaneledWorkspaceProjectSwitcher :project="selectedProject" :projects="workspaceProjects" :href-for-page="breadcrumbHref"
            :compact="context.iconCollapsed" :is-mobile="context.isMobile" @navigate="navigateFromProjectSwitcher" />
        </div>
      </template>
      <template #navigation="context">
        <PaneledWorkspaceNavigationViews :chat-navigation="chatNavigation" :recent-chats="recentChats" :active-chat="view === 'Chat' ? conversations.selected : undefined" @open-chat="openSidebarChat" v-model:groups-open="workspaceGroupsOpen" :context="navigationContext" :initialized="navigationInitialized"
          :pinned-section="pinnedSection" :pinned-pages="pinnedPages" @update:pinned-pages="setPinnedPages"
          :categories="workspaceCategories" :view="view" :page-title="pageTitle" :project-name="lastProject.name"
          :icon-collapsed="context.iconCollapsed" :is-mobile="context.isMobile" :menu-open="workspaceMenuOpen" :run-count="compute.runs.length"
          :href-for-page="breadcrumbHref" :page-label="pageLabel" :page-avatar="pageAvatar" :project-guide="projectGuide" :projects-section="projectsSection && !singleProjectsRow" :compact-show-more="compactShowMore"
          @navigate="navigateLink" @show-more="showMoreItems" @create-project="navigate('New project')" @create-run="createRun" />
      </template>
      <template #footer="context">
        <div class="paneled-workspace-demo__workspace-row" :data-collapsed="context.iconCollapsed || undefined">
          <WorkspaceSwitcher show-arrow :model-value="namespace" v-model:open="workspaceMenuOpen" :items="workspaceOptions"
            :workspace-actions="[{ value: 'New group', label: 'Create Group', icon: Plus }, { value: 'Groups', label: 'Show all groups', icon: UsersRound }]" @action="navigate($event.value)"
            label="Workspaces" account-label="ros@example.test" :teleport="!context.isMobile"
            :positioning="{ placement: context.iconCollapsed ? 'right-end' : 'top-start', gutter: 6, strategy: 'fixed' }" @update:model-value="changeNamespace">
            <template #trigger="{ workspace, disabled }">
              <Sidebar.MenuButton :icon="workspace?.icon" :disabled="disabled" :aria-label="`Workspace: ${namespace}`"
                :tooltip="workspaceMenuOpen ? undefined : `Workspace: ${namespace}`"
                class="paneled-workspace-demo__workspace paneled-workspace-demo__workspace-switcher">
                <template v-if="workspace?.avatarSrc" #icon>
                  <Avatar.Root size="sm">
                    <Avatar.Image :src="workspace.avatarSrc" alt="" />
                    <Avatar.Fallback>{{ workspace.initials }}</Avatar.Fallback>
                  </Avatar.Root>
                </template>
                <span>{{ namespace }}</span><ChevronsUpDown aria-hidden="true" />
              </Sidebar.MenuButton>
            </template>
          </WorkspaceSwitcher>
        </div>
      </template>
      <template #default="context">
        <div class="paneled-workspace-demo__surface" :data-all-projects="view === 'All projects' || undefined">
          <AppShell.Panels v-model:detail-open="detailOpen" v-model:aside-open="asideOpen" v-model:aside-maximized="asideMaximized"
            detail-label="Simulation run details" :aside-label="panelTitle" resize-label="Resize simulation run panels" :aside-resize-label="`Resize ${panelTitle}`"
            :initial-detail-focus="() => detailHeading ?? null" :final-detail-focus="finalDetailFocus"
            :initial-aside-focus="() => asideHeading ?? null" :final-aside-focus="finalAsideFocus">
            <template #header>
              <header ref="panelToolbar" :class="{ 'paneled-workspace-demo__panel-toolbar': insetHeader }" aria-label="Workspace toolbar">
                <PaneledWorkspaceBreadcrumbs :namespace="namespace" :project="selectedProject" :projects="workspaceProjects"
                  :view="view" :page-title="pageTitle" :settings="isSettings" :href-for-page="breadcrumbHref" @open="navigateLink" @navigate="navigate" />
                <PaneledWorkspaceHeaderControls v-if="insetHeader" :namespace="namespace" :project-code="selectedProject?.code" :compute="compute" :credits-ready="creditsReady" :active-run-count="activeRunCount" :notifications="namespaceNotifications" :search-open="searchOpen" :inset-header="insetHeader" :is-mobile="context.isMobile" :sidebar-search="sidebarSearch"
                  @search="showSearch" @navigate="navigate" @add-credits="compute.balanceCents += $event" @open-notification="openNotification" @read-all="readAllNotifications" />
              </header>
            </template>
            <PaneledWorkspaceAiChat v-if="view === 'Chat'" :key="currentChat.id" :page-title="chatTitle" :model-value="currentChat" :namespace="namespace" :runs="compute.runs" />
                <section v-else class="paneled-workspace-demo__list-scroll" :data-width="isLimitedPage ? 'limited' : undefined" aria-label="Workspace page">
                  <div ref="pageContent" class="paneled-workspace-demo__page-content" :data-width="isLimitedPage ? 'limited' : undefined">
                  <div class="paneled-workspace-demo__page-heading"><h2>{{ pageTitle }}</h2><Button v-if="view === 'Simulation' || view === 'Simulation runs'" size="sm" :icon="Plus" @click="createRun">{{ view === 'Simulation' ? 'Create simulation' : 'New simulation run' }}</Button><Button v-else-if="view === 'All projects'" variant="primary" :icon="Plus" class="paneled-workspace-demo__create-project" @click="navigate('New project')">New project</Button><Button v-else-if="!isExplorePage && !isSettings" size="sm" variant="outline" :icon="CirclePlay" @click="navigate('Simulation runs')">View simulation runs</Button></div>
                  <PaneledWorkspaceSettingsPages v-if="isSettings" :page="pageTitle" :namespace="namespace" :compute="compute" :project-count="workspaceProjects.length" />
                  <PaneledWorkspaceProjectPages v-else-if="selectedProject && isProjectOverview" page="Applications" :project="projectName" :href-for-page="breadcrumbHref" @navigate="navigate" />
                  <PaneledWorkspaceProjects v-else-if="view === 'All projects'" :projects="workspaceProjects" :href-for-page="breadcrumbHref" @open="navigateLink" />
                  <PaneledWorkspaceExplore v-else-if="isExplorePage" :page="view" :projects="workspaceProjects" :href-for-page="breadcrumbHref" @navigate="navigate" @open="navigateLink" />
                  <div v-else-if="view === 'Recents'" class="paneled-workspace-demo__overview">
                    <p>Continue with recent simulation runs in {{ namespace }}.</p>
                    <Table compact aria-label="Recent simulation runs">
                      <Table.Header><Table.Row><Table.Head scope="col">Simulation run</Table.Head><Table.Head scope="col">Status</Table.Head></Table.Row></Table.Header>
                      <Table.Body><Table.Row v-for="run in compute.runs.slice(0, 4)" :key="run.id">
                        <Table.Cell><Button variant="link" size="sm" @click="openRun(run, $event)">{{ run.name }}</Button></Table.Cell>
                        <Table.Cell><Badge :variant="runStatusVariant(run.status)">{{ run.status }}</Badge></Table.Cell>
                      </Table.Row></Table.Body>
                    </Table>
                  </div>
                  <ActivityFeed.Root v-else-if="view === 'Activities' && !selectedProject">
                    <ActivityFeed.List aria-label="Workspace activities">
                      <ActivityFeed.Item v-for="(event, index) in events" :key="index">
                        <ActivityFeed.Marker variant="icon"><Activity aria-hidden="true" /></ActivityFeed.Marker>
                        <ActivityFeed.Content><ActivityFeed.Title>{{ event }}</ActivityFeed.Title></ActivityFeed.Content>
                      </ActivityFeed.Item>
                    </ActivityFeed.List>
                  </ActivityFeed.Root>
                  <div v-else-if="view === 'Groups'" class="paneled-workspace-demo__overview">
                    <p>Choose a group to open its workspace.</p>
                    <Table compact aria-label="Groups">
                      <Table.Header><Table.Row><Table.Head scope="col">Group</Table.Head><Table.Head scope="col">Details</Table.Head></Table.Row></Table.Header>
                      <Table.Body><Table.Row v-for="group in workspaceOptions.filter(item => item.value !== 'Ros.Space')" :key="group.value">
                        <Table.Cell><Button variant="link" size="sm" :icon="group.icon" @click="changeNamespace(group.value)">{{ group.name }}</Button></Table.Cell>
                        <Table.Cell>{{ group.description }}</Table.Cell>
                      </Table.Row></Table.Body>
                    </Table>
                  </div>
                  <PaneledWorkspaceCalculators v-else-if="isCalculatorPage" :key="view" :page="view" />
                  <PaneledWorkspaceProjectPages v-else-if="isLimitedPage && view !== 'Dashboard'" :key="`${namespace}-${selectedProject?.code}-${view}`" :page="view" :project="projectName" :href-for-page="breadcrumbHref" @navigate="navigate" @rename="renameProject" />
                  <PaneledWorkspaceComputePages v-else-if="['Simulation runs', 'Analytics', 'Compute usage', 'Billing'].includes(view)" :key="`${namespace}-${view}`" :page="view" :namespace="view === 'Analytics' ? projectName : namespace" :compute="compute" v-model:filter="stateFilter" v-model:query="filter" :selected-id="detailOpen ? detailId : undefined" @open="openRun" />
                  <div v-else-if="utilityDescription" class="paneled-workspace-demo__overview">
                    <p>{{ utilityDescription }}</p>
                    <Button variant="outline" size="sm" @click="navigate('Dashboard')">Return to Dashboard</Button>
                  </div>
                  <div v-else class="paneled-workspace-demo__overview">
                    <p>Follow simulations in {{ selectedProject?.name ?? namespace }}, from the first mesh to the final report.</p>
                    <div class="paneled-workspace-demo__summary">
                      <div><strong>{{ activeRunCount }}</strong><span>Active simulation runs</span></div>
                      <div><strong>{{ compute.runs.filter(run => run.status === 'Queued').length }}</strong><span>Queued simulation runs</span></div>
                      <div><strong>{{ compute.runs.filter(run => run.status === 'Completed').length }}</strong><span>Completed simulation runs</span></div>
                    </div>
                    <h3>{{ view === 'Keyboard shortcuts' ? 'Keyboard shortcuts' : 'Recent simulation runs' }}</h3>
                    <dl v-if="view === 'Keyboard shortcuts'"><div><dt>Show keyboard shortcuts</dt><dd><Kbd>?</Kbd></dd></div><div><dt>Search or go to</dt><dd><KbdGroup><Kbd>Ctrl</Kbd><span>+</span><Kbd>K</Kbd></KbdGroup></dd></div><div><dt>Close a panel or popup</dt><dd>Escape</dd></div><div><dt>Resize split panels</dt><dd>Focus the separator and use arrow keys</dd></div></dl>
                    <ul v-else><li v-for="run in compute.runs.slice(0, 4)" :key="run.id"><Button variant="link" size="sm" :icon="ArrowUpRight" icon-position="inline-end" @click="openRun(run, $event)">{{ run.name }}</Button><p>{{ run.id }} · {{ run.status }} · {{ run.cpus }} vCPUs</p></li></ul>
                    <p class="paneled-workspace-demo__quiet">This workspace uses local example data. Your changes last until reload.</p>
                  </div>
                  </div>
                </section>
          <template #detail="{ close }">
            <div class="paneled-workspace-demo__detail-bar"><span>{{ namespace }} <strong>{{ currentRun?.id }}</strong></span><Button variant="ghost" size="sm" shape="square" :icon="X" aria-label="Close details" @click="close" /></div>
            <div v-if="currentRun" class="paneled-workspace-demo__detail-scroll">
              <h2 ref="detailHeading" tabindex="-1">{{ currentRun.name }}</h2>
              <p class="paneled-workspace-demo__detail-meta"><Badge :variant="runStatusVariant(currentRun.status)">{{ currentRun.status }}</Badge> {{ currentRun.id }}</p>
              <div class="paneled-workspace-demo__detail-columns">
                <article>
                  <h3>Simulation summary</h3>
                  <p>Compute allocation: {{ currentRun.cpus }} vCPUs. Runtime: {{ currentRun.elapsed }}.</p>
                  <h3>Result validation</h3>
                  <ul><li>Check mesh quality and boundary conditions.</li><li>Check residual convergence and mass balance.</li><li>Compare pressure, velocity, and temperature fields with the reference case.</li></ul>
                  <blockquote>Keep the reference case unchanged. Save each comparison as a separate simulation run.</blockquote>
                  <p class="paneled-workspace-demo__quiet">Local example data. No solver or compute service is connected. New runs and cancellations update this preview only.</p>
                  <h3>Run notes</h3>
                  <ol class="paneled-workspace-demo__comments">
                    <li v-for="(note, index) in currentNotes" :key="index"><Avatar.Root><Avatar.Fallback>{{ note.author.split(' ').map(word => word[0]).join('') }}</Avatar.Fallback></Avatar.Root><div><strong>{{ note.author }}</strong><p>{{ note.text }}</p></div></li>
                    <li v-if="!currentNotes.length" class="paneled-workspace-demo__quiet">No notes yet.</li>
                  </ol>
                  <form class="paneled-workspace-demo__comment-form" @submit.prevent="addComment"><Field.Root><Field.Label>Add a run note</Field.Label><Field.Textarea v-model="comment" :rows="3" placeholder="Record setup changes or observations…" /></Field.Root><Button size="sm" variant="outline" :disabled="!comment.trim()" type="submit">Add note</Button></form>
                </article>
                <aside aria-label="Simulation run properties">
                  <dl><div><dt>Status</dt><dd>{{ currentRun.status }}</dd></div><div><dt>Workspace</dt><dd>{{ namespace }}</dd></div><div><dt>Compute</dt><dd>{{ currentRun.cpus }} vCPUs</dd></div><div><dt>Runtime</dt><dd>{{ currentRun.elapsed }}</dd></div><div><dt>Compute rate</dt><dd>{{ creditAmount(currentRun.hourlyCents) }} / hour while running</dd></div><div><dt>Cost to date</dt><dd>{{ creditAmount(currentRun.costCents) }}</dd></div></dl>
                  <Button v-if="currentRun.status === 'Running' || currentRun.status === 'Queued'" size="sm" variant="outline" :icon="X" @click="cancelRun">Cancel simulation run</Button>
                </aside>
              </div>
            </div>
          </template>
          <template #aside="{ toggleMaximized, canMaximize }">
            <header><h2 ref="asideHeading" tabindex="-1">{{ panelTitle }}</h2><Button v-if="canMaximize" class="paneled-workspace-demo__activity-size" variant="ghost" size="sm" shape="square" :icon="asideMaximized ? Minimize2 : Maximize2" :aria-label="`${asideMaximized ? 'Restore' : 'Maximize'} ${panelTitle}`" @click="toggleMaximized" /><Button variant="ghost" size="sm" shape="square" :icon="X" :aria-label="`Close ${panelTitle}`" @click="updateAsideOpen(false)" /></header>
            <PaneledWorkspaceAiChat v-if="sidePanel === 'ai'" :key="conversations.selected" v-model="conversations.chats[conversations.selected]" :namespace="namespace" :runs="compute.runs" />
            <template v-else>
              <p>Recent updates across {{ namespace }}.</p><div class="paneled-workspace-demo__activity-scroll" :data-scroll-start="activityScrollStart || undefined" :data-scroll-end="activityScrollEnd || undefined"><ol ref="activityList" @scroll="updateActivityScroll"><li v-for="(event, index) in events" :key="index"><Activity aria-hidden="true" /><div><p>{{ event }}</p><small>{{ index ? 'Earlier today' : 'Latest update' }}</small></div></li></ol></div><Button size="sm" variant="outline" @click="navigate('Activities', ''); updateAsideOpen(false)">View activity log</Button>
            </template>
          </template>
          </AppShell.Panels>
        </div>
        <AppShell.SearchDialog v-model:open="searchOpen" class="workspace-search-dialog paneled-workspace-search-dialog" aria-label="Search paneled workspace" :data-search-keyboard="searchKeyboard || undefined" @pointermove.capture="searchKeyboard = false" @keydown.capture="searchKeyboard = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp'].includes($event.key)">
          <CommandPalette.Panel v-model:value="searchQuery" :open="searchOpen" :items="searchGroups" :filter="false" :get-selectable-items="selectableSearchItems" :item-to-string-value="entryLabel" :item-to-value="entryValue" @close="searchOpen = false" @select="selectSearch">
            <CommandPalette.Input aria-label="Search pages and simulation runs" placeholder="Type to search…" />
            <CommandPalette.List><CommandPalette.Results v-slot="{ item: group }"><CommandPalette.Group :items="(group as SearchGroup).items"><CommandPalette.GroupLabel>{{ (group as SearchGroup).label }}</CommandPalette.GroupLabel><CommandPalette.ResultItem v-for="item in (group as SearchGroup).items" :key="entryValue(item)" :value="item" :title="item.label" :description="item.description" :show-arrow="false" /></CommandPalette.Group></CommandPalette.Results><CommandPalette.Empty>No pages or simulation runs found.</CommandPalette.Empty></CommandPalette.List>
          </CommandPalette.Panel>
        </AppShell.SearchDialog>
      </template>
      <template #rail>
        <ToolbarButton v-if="view !== 'Chat'" data-chat-rail-trigger variant="ghost" size="sm" :icon="Sparkles" tooltip="AI chat" :tooltip-placement="railOnBottom ? 'top' : 'left'" :aria-expanded="asideOpen && sidePanel === 'ai'" @click="toggleTool('ai', $event)" />
        <ToolbarButton variant="ghost" size="sm" :icon="Activity" tooltip="Activities" :tooltip-placement="railOnBottom ? 'top' : 'left'" :aria-expanded="asideOpen && sidePanel === 'activities'" @click="toggleTool('activities', $event)" />
        <PaneledWorkspaceFeatureFlags :rail-on-bottom="railOnBottom"
          :inset-header="insetHeader" @update:inset-header="setStoredInsetHeader"
          :centered-search="centeredSearch" @update:centered-search="setCenteredSearch"
          :logo-sidebar-toggle="logoSidebarToggle" @update:logo-sidebar-toggle="setLogoSidebarToggle"
          :sidebar-search="sidebarSearch" @update:sidebar-search="setSidebarSearch"
          :home-chat-toolbar="homeChatToolbar" @update:home-chat-toolbar="setHomeChatToolbar"
          :smart-resize="smartResize" @update:smart-resize="setSmartResize"
          :show-snap-guide="showSnapGuide" @update:show-snap-guide="setShowSnapGuide"
          :dot-matrix-project-icons="dotMatrixProjectIcons" @update:dot-matrix-project-icons="setDotMatrixProjectIcons"
          :indent-project-shortcuts="indentProjectShortcuts" @update:indent-project-shortcuts="setIndentProjectShortcuts"
          :project-guide="projectGuide" @update:project-guide="setProjectGuide"
          :project-heading-link="projectHeadingLink" @update:project-heading-link="setProjectHeadingLink"
          :collapsible-projects="collapsibleProjects" @update:collapsible-projects="setCollapsibleProjects"
          :projects-section="projectsSection" @update:projects-section="setProjectsSection"
          :single-projects-row="singleProjectsRow" @update:single-projects-row="setSingleProjectsRow"
          :compact-show-more="compactShowMore" @update:compact-show-more="setCompactShowMore"
          :view-all-projects="viewAllProjects" @update:view-all-projects="setViewAllProjects"
          :pinned-section="pinnedSection" @update:pinned-section="setPinnedSection" />
        <PaneledWorkspaceHelpMenu :rail-on-bottom="railOnBottom" :href-for-page="breadcrumbHref" @navigate="navigate" />
      </template>
    </AppShell.Root>
  </div>
</template>

<style src="./sidebar-paneled-workspace-demo.css"></style>
<style src="./paneled-workspace-inset-header.css"></style>
