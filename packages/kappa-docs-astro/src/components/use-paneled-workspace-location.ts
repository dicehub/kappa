import { computed, onMounted, provide, ref, watch, type InjectionKey } from "vue";
import { projectContextPages, resolveWorkspacePage, workspacePages } from "./paneled-workspace-navigation";
import { workspaceProjects, type WorkspaceProject } from "./paneled-workspace-projects";
import { isWorkspaceSettingsPage, settingsPageTitle, type WorkspaceNavigationContext } from "./paneled-workspace-settings";
import type { usePaneledWorkspaceLayout } from "./use-paneled-workspace-layout";

type FeatureFlags = ReturnType<typeof usePaneledWorkspaceLayout>["featureFlags"];
export const workspaceHrefKey: InjectionKey<(page: string) => string> = Symbol("workspace-href");

// Navigation state belongs to the example. Sidebar parts do not depend on a router.
export function usePaneledWorkspaceLocation(standalone: boolean, flags: FeatureFlags, chat: { currentId: () => string; restoreThread: (id: string) => boolean }) {
  const projects = ref(workspaceProjects.map(project => ({ ...project })));
  const view = ref("Simulation runs");
  const selectedProject = ref<WorkspaceProject>();
  // Keep the outgoing project's content intact until its slide has finished.
  const lastProject = ref(projects.value[0]);
  const overviewPage = (project: WorkspaceProject) => workspaceProjects.find(item => item.code === project.code)!.name;
  const isProjectOverview = computed(() => !!selectedProject.value && overviewPage(selectedProject.value) === view.value);
  const navigationContext = computed<WorkspaceNavigationContext>(() => selectedProject.value ? "project" : isWorkspaceSettingsPage(view.value) ? "settings" : "workspace");

  function destination(requested: string, projectCode = selectedProject.value?.code) {
    const resolved = resolveWorkspacePage(requested);
    const legacyProjectPage = ["Project settings", "Project Settings", "Project activity", "Activity log", "Activity"].includes(requested);
    const namedProject = projects.value.find(project => project.code === resolved || overviewPage(project) === resolved);
    let page = namedProject ? overviewPage(namedProject) : workspacePages.includes(resolved) ? resolved : "Dashboard";
    let project = namedProject ?? projects.value.find(project => project.code === projectCode);
    if (!namedProject && !projectContextPages.includes(page)) project = undefined;
    // Old project-page bookmarks did not carry a project code.
    if (!project && projectContextPages.includes(page) && (legacyProjectPage || !["Simulation runs", "Compute usage", "Activities", "Settings", "New application"].includes(page))) {
      project = projects.value.find(item => item.code === "AV-07");
    }
    if (page === "Overview" && project) page = overviewPage(project);
    if (!project && isWorkspaceSettingsPage(page)) page = settingsPageTitle(page);
    return { page, project };
  }

  function renameProject(name: string) {
    if (selectedProject.value && name.trim()) selectedProject.value.name = name.trim();
  }

  function writePage(params: URLSearchParams, target: ReturnType<typeof destination>) {
    params.set("view", target.page);
    if (target.project) params.set("project", target.project.code);
    else params.delete("project");
    if (target.page === "Chat") params.set("thread", chat.currentId());
    else params.delete("thread");
  }

  function query(params: URLSearchParams) {
    params.delete("flags");
    // Only registered flag names reach this list. Keep the commas readable in copied URLs.
    return flags.list.value === null ? params.toString() : `flags=${flags.list.value}&${params}`;
  }

  function replaceLocation(url: URL) {
    url.search = query(url.searchParams);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }

  if (standalone) watch(flags.list, () => replaceLocation(new URL(window.location.href)));
  else onMounted(() => flags.restore(null));

  // Profile links always target the workspace, even from project settings.
  provide(workspaceHrefKey, page => `/examples/appshell/paneled-workspace?${query(new URLSearchParams({ view: page }))}`);

  function hrefForPage(page: string) {
    const params = new URLSearchParams();
    writePage(params, destination(page));
    return `${standalone ? "" : "/examples/appshell/paneled-workspace"}?${query(params)}`;
  }

  function selectPage(page: string, updateLocation = true, projectCode = selectedProject.value?.code) {
    const target = destination(page, projectCode);
    const nextContext = target.project ? "project" : isWorkspaceSettingsPage(target.page) ? "settings" : "workspace";
    const contextChanged = nextContext !== navigationContext.value || target.project?.code !== selectedProject.value?.code;
    view.value = target.page;
    selectedProject.value = target.project;
    if (target.project) lastProject.value = target.project;
    if (standalone && updateLocation) {
      const url = new URL(window.location.href);
      writePage(url.searchParams, target);
      url.search = query(url.searchParams);
      if (url.href !== window.location.href) window.history.pushState(null, "", url);
    }
    return contextChanged;
  }

  function readLocation() {
    const url = new URL(window.location.href);
    flags.restore(url.searchParams.get("flags"));
    let page = url.searchParams.get("view") ?? "Simulation runs";
    const thread = url.searchParams.get("thread");
    // Threads belong to this session. An expired bookmark opens the dashboard.
    if (page === "Chat" && thread !== null && !chat.restoreThread(thread)) page = "Dashboard";
    selectPage(page, false, url.searchParams.get("project") ?? "");
    writePage(url.searchParams, { page: view.value, project: selectedProject.value });
    replaceLocation(url);
  }

  return { projects, view, selectedProject, lastProject, isProjectOverview, navigationContext, hrefForPage, selectPage, readLocation, renameProject };
}
