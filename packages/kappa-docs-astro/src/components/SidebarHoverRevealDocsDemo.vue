<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type Component } from "vue";
import { AppShell } from "@dicehub/kappa/blocks/app-shell";
import { WorkspaceSwitcher } from "@dicehub/kappa/blocks/workspace-switcher";
import { namespaceSwitcherAvatarItems as workspaces } from "../data/workspace-switcher-demo";
import { Avatar } from "@dicehub/kappa/components/avatar";
import { Sidebar, type SidebarContextValue } from "@dicehub/kappa/components/sidebar";
import { CommandPalette } from "@dicehub/kappa/components/command-palette";
import { Dropdown } from "@dicehub/kappa/components/dropdown";
import { DirectionProvider } from "@dicehub/kappa/components/direction-provider";
import { Button, ToolbarButton } from "@dicehub/kappa/components/button";
import { Tabs } from "@dicehub/kappa/components/tabs";
import { Tooltip } from "@dicehub/kappa/components/tooltip";
import { Field } from "@dicehub/kappa/components/field";
import PaneledWorkspaceAiChat from "./PaneledWorkspaceAiChat.vue";
import type { WorkspaceChatState } from "./paneled-workspace-chat";
import { CalendarDays, Library, MessageCirclePlus, SquarePen, ChevronsLeft, ChevronsRight, ChevronsUpDown, Folder, House, Inbox, MessageCircle, Plus, Search, Settings, UserRound, UsersRound } from "@lucide/vue";

const props = withDefaults(defineProps<{ standalone?: boolean; applicationShell?: boolean }>(), { standalone: false, applicationShell: false });
const minNavigationWidth = 260;
const readingSpace = 240;
const host = ref<HTMLElement>();
const maxWidth = ref(600);
watch(host, (element, _, onCleanup) => {
  if (!element) return;
  const observer = new ResizeObserver(([entry]) => {
    const available = entry.contentRect.width - readingSpace;
    maxWidth.value = Math.max(minNavigationWidth, Math.min(600, Math.floor(props.standalone ? available / 2 : available)));
  });
  observer.observe(element);
  onCleanup(() => observer.disconnect());
}, { flush: "post" });
const workspace = ref("Ros.Space");
const workspaceActions = [
  { value: "settings", label: "Settings", icon: Settings },
  { value: "invite", label: "Invite members", icon: UsersRound },
];
const creationActions = [{ value: "add-workspace", label: "Add workspace", icon: Plus }];
const open = ref(true);
const locked = ref(false);
const end = ref(false);
const rtl = ref(false);
const selected = ref("Create a project");
const profile = ref("Casey Rivera");
const mobileProfilePositioning = computed(() => ({ placement: rtl.value ? 'left-start' : 'right-start', gutter: 4, strategy: 'fixed', fitViewport: true, overflowPadding: 8, overlap: true } as const));
const requests = ref(0);
const searchId = `hover-workspace-search-${useId()}`;
const searchOpen = ref(false);
const searchFromSidebar = ref(false);
const navigating = ref(false);
const query = ref("");
const home = { value: "home", label: "Home", icon: House, groups: [
  { title: "Getting started", items: ["Introduction", "Installation", "Create a project"] },
  { title: "Project workflow", items: ["Import geometry", "Prepare a mesh", "Run a simulation", "Review results"] },
  { title: "Reference", items: ["Configuration", "Keyboard shortcuts", "Troubleshooting"] },
] };
const chat = { value: "chat", label: "Chat", icon: MessageCircle, groups: [
  { title: "Recent chats", items: ["Mesh refinement notes", "Boundary condition review", "Compare simulation results"] },
] };
const projects = { value: "projects", label: "Projects", icon: Folder, groups: [
  { title: "Projects", items: ["Rotor study", "Channel flow", "Heat exchanger"] },
] };
const inbox = { value: "inbox", label: "Inbox", icon: Inbox, groups: [
  { title: "Messages", items: ["Mesh review is ready", "Geometry files uploaded", "Channel flow results"] },
] };
const notes = ref<Record<string, Record<string, string>>>({});
const conversations = ref<Record<string, Record<string, WorkspaceChatState>>>({});
const noteTitles = computed(() => Object.keys(notes.value[workspace.value] ?? {}));
const chatTitles = computed(() => Object.keys(conversations.value[workspace.value] ?? {}));
const contexts = computed(() => props.applicationShell ? [
  { ...home, groups: [
    ...(noteTitles.value.length ? [{ title: "Pages", items: noteTitles.value }] : []),
    ...home.groups, ...projects.groups,
  ] },
  { ...chat, groups: [{ title: "Recent chats", items: [...chatTitles.value, ...chat.groups[0].items] }] },
  { value: "meetings", label: "Meetings", icon: CalendarDays, groups: [
    { title: "Meeting notes", items: ["Design review", "Simulation planning"] },
  ] },
] : [home, chat, projects, inbox]);
const newChat = { label: "New chat", icon: MessageCirclePlus };
const shortcuts: Record<string, { label: string; icon: Component }[]> = {
  home: [{ label: "New page", icon: SquarePen }, newChat, { label: "Library", icon: Library }],
  chat: [newChat],
};
const activeContext = ref("home");
const contextRow = ref<HTMLElement>();
const expandedContextLabels = ref(false);
const openGroups = ref<Record<string, boolean>>(Object.fromEntries(contexts.value.flatMap(context => context.groups.map(group => [`${context.value}:${group.title}`, true]))));
const pages = computed(() => contexts.value.flatMap(context => context.groups.flatMap(group => group.items)));
const askAction = computed(() => query.value.trim() ? `Ask in a new chat: ${query.value.trim()}` : "");
const searchItems = computed(() => props.applicationShell
  ? [...pages.value, ...inbox.groups[0].items, ...(askAction.value ? [askAction.value] : [])]
  : pages.value);
const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-");
function navigate(page: string, setMobileOpen: SidebarContextValue["setMobileOpen"]) {
  selected.value = page;
  const context = contexts.value.find(context => context.groups.some(group => group.items.includes(page)));
  const group = context?.groups.find(group => group.items.includes(page));
  if (context && group) {
    activeContext.value = context.value;
    openGroups.value[`${context.value}:${group.title}`] = true;
  }
  setMobileOpen(false);
}
function openShortcut(action: string, setMobileOpen: SidebarContextValue["setMobileOpen"], prompt = "") {
  if (action === "New page") {
    const title = noteTitles.value.length ? `Untitled page ${noteTitles.value.length + 1}` : "Untitled page";
    notes.value[workspace.value] = { ...notes.value[workspace.value], [title]: "" };
    navigate(title, setMobileOpen);
  } else if (action === "New chat") {
    const title = `Chat ${chatTitles.value.length + 1}`;
    conversations.value[workspace.value] = {
      ...conversations.value[workspace.value], [title]: { drafts: { [workspace.value]: prompt }, threads: {} },
    };
    navigate(title, setMobileOpen);
  } else {
    navigate(action, setMobileOpen);
  }
}
function resetWorkspace() {
  activeContext.value = "home";
  selected.value = "Create a project";
  openGroups.value["home:Getting started"] = true;
}
function keepContextVisible() {
  const tab = contextRow.value?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
  const rail = tab?.closest<HTMLElement>('[role="tablist"]');
  if (!tab || !rail) return;
  const target = tab.getBoundingClientRect();
  const bounds = rail.getBoundingClientRect();
  if (target.left < bounds.left || target.right > bounds.right) tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}
watch([activeContext, contextRow], () => nextTick(keepContextVisible), { flush: "post" });
watch(contextRow, (row, _, onCleanup) => {
  if (!row) { expandedContextLabels.value = false; return; }
  const measure = row.querySelector<HTMLElement>('[data-context-measure]');
  const list = row.querySelector<HTMLElement>('[role="tablist"]');
  if (!measure || !list) return;
  const observer = new ResizeObserver(() => {
    expandedContextLabels.value = measure.getBoundingClientRect().width <= list.getBoundingClientRect().width;
    keepContextVisible();
  });
  observer.observe(list);
  observer.observe(measure);
  onCleanup(() => observer.disconnect());
}, { flush: "post" });
function updateOpen(value: boolean) { if (!locked.value) open.value = value; }
function search(fromSidebar: boolean, event?: MouseEvent) {
  if (event?.currentTarget instanceof HTMLElement) event.currentTarget.focus({ preventScroll: true });
  searchFromSidebar.value = fromSidebar;
  navigating.value = false;
  query.value = "";
  searchOpen.value = true;
}
async function selectPage(item: unknown, context: SidebarContextValue) {
  const prompt = props.applicationShell && item === askAction.value ? query.value.trim() : "";
  navigating.value = true;
  searchOpen.value = false;
  await nextTick();
  if (prompt) openShortcut("New chat", context.setMobileOpen, prompt);
  else navigate(String(item), context.setMobileOpen);
}
function shortcut(event: KeyboardEvent) {
  if (event.key.toLowerCase() !== "k" || !event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented || event.repeat || event.isComposing || searchOpen.value) return;
  const target = event.composedPath().find(node => node instanceof HTMLElement) as HTMLElement | undefined;
  const sidebar = contextRow.value?.closest('[data-slot="sidebar"]');
  const inSidebar = Boolean(target && sidebar?.contains(target));
  if (!props.standalone && !inSidebar && (!target || !host.value?.contains(target))) return;
  const drawer = inSidebar ? sidebar?.closest('[data-slot="sidebar-dialog"]') : null;
  const overlays = document.querySelectorAll('[role="dialog"][data-state="open"], [role="menu"][data-state="open"]');
  if (Array.from(overlays).some(layer => layer !== drawer)) return;
  if (target?.isContentEditable || target?.closest('input, textarea, select, [role="textbox"], [role="combobox"], [role="searchbox"], [role="dialog"]:not([data-slot="sidebar-dialog"]), [role="menu"], [role="listbox"]')) return;
  event.preventDefault();
  event.stopPropagation();
  search(inSidebar);
}
onMounted(() => window.addEventListener("keydown", shortcut));
onBeforeUnmount(() => window.removeEventListener("keydown", shortcut));
</script>

<template>
  <div ref="host" class="sidebar-hover-demo" :data-standalone="props.standalone || undefined" :data-sidebar-block="props.applicationShell ? 'hover-reveal' : undefined" data-sidebar-demo="hover-reveal" @keydown="shortcut">
    <DirectionProvider :locale="rtl ? 'ar' : 'en'">
      <AppShell.Root :open="open" peekable collapsible="offcanvas" content-max-width="42rem" resizable :full-screen-on-mobile="props.applicationShell"
        :default-width="props.applicationShell ? 270 : undefined" :min-width="minNavigationWidth" :max-width="maxWidth" :collapse-on-resize="false"
        :mobile-breakpoint-reference="props.standalone ? 'viewport' : 'container'"
        :mobile-breakpoint="props.standalone ? undefined : minNavigationWidth + readingSpace"
        :side="end ? 'end' : 'start'" :dir="rtl ? 'rtl' : 'ltr'" label="Hover navigation"
        :trigger-props="{ peek: true, expandLabel: 'Pin sidebar open' }" :navigation-props="{ class: ['sidebar-hover-demo__navigation', { 'sidebar-hover-demo__navigation--shell': props.applicationShell }] }" class="sidebar-hover-demo__layout"
        @update:open="updateOpen" @open-change="requests += 1">
        <template #header="{ isMobile, open, setMobileOpen }">
          <Sidebar.Trigger v-if="props.applicationShell && !isMobile" expand-label="Pin sidebar open" />
          <Sidebar.Trigger v-else-if="!isMobile" :expand-label="'Pin sidebar open'" class="sidebar-hover-demo__pin">
            <component :is="open !== (end !== rtl) ? ChevronsLeft : ChevronsRight" aria-hidden="true" />
            <span class="sidebar-hover-demo__sr-only">{{ open ? 'Collapse sidebar' : 'Pin sidebar open' }}</span>
          </Sidebar.Trigger>
          <div v-if="props.applicationShell" class="sidebar-hover-demo__header-actions">
            <ToolbarButton :icon="Inbox" tooltip="Inbox" @click="navigate('Inbox', setMobileOpen)" />
            <ToolbarButton :icon="SquarePen" tooltip="New page" @click="openShortcut('New page', setMobileOpen)" />
          </div>
        </template>
        <template #navigation="{ setMobileOpen, isMobile }">
          <AppShell.SearchTrigger v-if="props.applicationShell" class="sidebar-hover-demo__search-field" data-hover-search-trigger
            label="Search or ask" shortcut="Ctrl+K" aria-keyshortcuts="Control+K" :aria-expanded="searchOpen"
            :aria-controls="!searchOpen || searchFromSidebar ? searchId : undefined" @click="search(true, $event)" />
          <Tabs.Root v-model="activeContext" :lazy-mount="false" :unmount-on-exit="false" class="sidebar-hover-demo__contexts">
            <Tabs.Context v-slot="tabs"><div ref="contextRow" class="sidebar-hover-demo__context-row" :data-labels-expanded="expandedContextLabels || undefined" @transitionend="keepContextVisible">
              <div class="sidebar-hover-demo__context-measure-clip" aria-hidden="true" inert><div class="sidebar-hover-demo__context-list kappa-tabs__list sidebar-hover-demo__context-measure" data-context-measure>
                <span v-for="context in contexts" :key="context.value" class="sidebar-hover-demo__context-tab kappa-tabs__trigger">
                  <component :is="context.icon" aria-hidden="true" />
                  <span class="sidebar-hover-demo__context-label"><span>{{ context.label }}</span></span>
                </span>
              </div></div>
              <Tabs.List aria-label="Navigation context" class="sidebar-hover-demo__context-list">
                <Tooltip.Root v-for="context in contexts" :key="context.value" :disabled="expandedContextLabels || activeContext === context.value"
                  :ids="{ trigger: tabs.getTriggerProps({ value: context.value }).id }">
                  <Tabs.Trigger :value="context.value" :aria-label="context.label" class="sidebar-hover-demo__context-tab" as-child>
                    <Tooltip.Trigger as-child><button type="button">
                        <component :is="context.icon" aria-hidden="true" />
                        <span class="sidebar-hover-demo__context-label" aria-hidden="true"><span>{{ context.label }}</span></span>
                    </button></Tooltip.Trigger>
                  </Tabs.Trigger>
                  <Tooltip.Content :teleport="!isMobile">{{ context.label }}</Tooltip.Content>
                </Tooltip.Root>
              </Tabs.List>
              <Tooltip.Root v-if="!props.applicationShell">
                <Tooltip.Trigger as-child>
                  <Button variant="ghost" :icon="Search" class="sidebar-hover-demo__search" data-hover-search-trigger
                    aria-label="Search workspace pages" aria-keyshortcuts="Control+K" aria-haspopup="dialog" :aria-expanded="searchOpen"
                    :aria-controls="!searchOpen || searchFromSidebar ? searchId : undefined" @click="search(true, $event)" />
                </Tooltip.Trigger>
                <Tooltip.Content :teleport="!isMobile">Search (Ctrl + K)</Tooltip.Content>
              </Tooltip.Root>
            </div></Tabs.Context>
            <Tabs.Content v-for="context in contexts" :key="context.value" :value="context.value" class="sidebar-hover-demo__context-panel">
              <Sidebar.Menu v-if="props.applicationShell && shortcuts[context.value]" aria-label="Quick actions" class="sidebar-hover-demo__shortcuts">
                <Sidebar.MenuItem v-for="action in shortcuts[context.value]" :key="action.label">
                  <Sidebar.MenuButton :icon="action.icon" @click="openShortcut(action.label, setMobileOpen)">{{ action.label }}</Sidebar.MenuButton>
                </Sidebar.MenuItem>
              </Sidebar.Menu>
              <Sidebar.Group v-for="group in context.groups" :key="group.title">
                <Sidebar.Collapsible v-model:open="openGroups[`${context.value}:${group.title}`]">
                  <Sidebar.CollapsibleTrigger class="sidebar-hover-demo__group-trigger" :data-active-descendant="!openGroups[`${context.value}:${group.title}`] && group.items.includes(selected) || undefined"><Sidebar.MenuChevron />{{ group.title }}</Sidebar.CollapsibleTrigger>
                  <Sidebar.CollapsibleContent>
                    <Sidebar.MenuSub :aria-label="group.title" class="sidebar-hover-demo__pages">
                      <Sidebar.MenuSubItem v-for="page in group.items" :key="page">
                        <Sidebar.MenuButton :href="`?page=${slug(page)}`" :active="selected === page"
                          @click.prevent="navigate(page, setMobileOpen)">{{ page }}</Sidebar.MenuButton>
                      </Sidebar.MenuSubItem>
                    </Sidebar.MenuSub>
                  </Sidebar.CollapsibleContent>
                </Sidebar.Collapsible>
              </Sidebar.Group>
            </Tabs.Content>
          </Tabs.Root>
        </template>
        <template #footer="{ isMobile }">
          <Dropdown.Root v-if="!props.applicationShell" aria-label="Account menu" :positioning="{ placement: 'top-start', gutter: 6, strategy: 'fixed' }">
            <Dropdown.Trigger as-child><Sidebar.MenuButton :icon="UserRound">{{ profile }}</Sidebar.MenuButton></Dropdown.Trigger>
            <Dropdown.Content :teleport="!isMobile">
              <Dropdown.Item value="preferences" @select="selected = 'Preferences'">Preferences</Dropdown.Item>
              <Dropdown.Sub aria-label="Switch profile" :positioning="isMobile ? mobileProfilePositioning : undefined">
                <Dropdown.SubTrigger>Switch profile</Dropdown.SubTrigger>
                <Dropdown.SubContent :teleport="!isMobile">
                  <Dropdown.RadioGroup v-model="profile">
                    <Dropdown.RadioItem v-for="name in ['Casey Rivera', 'Jordan Lee']" :key="name" :value="name" close-on-select>{{ name }}</Dropdown.RadioItem>
                  </Dropdown.RadioGroup>
                </Dropdown.SubContent>
              </Dropdown.Sub>
            </Dropdown.Content>
          </Dropdown.Root>
          <WorkspaceSwitcher v-model="workspace" :items="workspaces" label="Workspaces" account-label="ros@example.test" class="sidebar-hover-demo__workspace-menu"
            :actions="workspaceActions" :workspace-actions="creationActions" :teleport="!isMobile"
            :positioning="{ placement: 'top-start', gutter: 6, strategy: 'fixed', overflowPadding: 8 }"
            @update:model-value="resetWorkspace" @action="selected = $event.label">
            <template #trigger="{ workspace: current }">
              <Sidebar.MenuButton :icon="current?.icon" :aria-label="`Workspace: ${workspace}`" class="sidebar-hover-demo__workspace">
                <template v-if="current?.avatarSrc" #icon>
                  <Avatar.Root size="sm">
                    <Avatar.Image :src="current.avatarSrc" alt="" />
                    <Avatar.Fallback>{{ current.initials }}</Avatar.Fallback>
                  </Avatar.Root>
                </template>
                <span>{{ workspace }}</span><ChevronsUpDown aria-hidden="true" />
              </Sidebar.MenuButton>
            </template>
          </WorkspaceSwitcher>
        </template>
        <template #toolbar>{{ selected }}</template>
        <template #default="context">
          <CommandPalette.Dialog :ids="{ content: searchId }" v-model:open="searchOpen" aria-label="Search workspace pages"
            :restore-focus="!navigating || !context.isMobile">
            <CommandPalette.Panel v-model:value="query" :open="searchOpen" :items="searchItems"
              @close="searchOpen = false" @select="item => selectPage(item, context)">
              <CommandPalette.Input placeholder="Search workspace pages…" />
              <CommandPalette.List>
                <CommandPalette.Results v-slot="{ item }"><CommandPalette.Item :value="item">{{ item }}</CommandPalette.Item></CommandPalette.Results>
                <CommandPalette.Empty>No pages found.</CommandPalette.Empty>
              </CommandPalette.List>
              <CommandPalette.Footer><span>↑↓ Navigate</span><span>Enter Open</span><span>Esc Close</span></CommandPalette.Footer>
            </CommandPalette.Panel>
          </CommandPalette.Dialog>
          <article class="sidebar-hover-demo__article">
            <span class="sidebar-hover-demo__eyebrow">{{ workspace }}</span>
            <h2>{{ selected }}</h2>
            <Field.Root v-if="props.applicationShell && noteTitles.includes(selected)">
              <Field.Label>Page notes</Field.Label>
              <Field.Textarea v-model="notes[workspace][selected]" :rows="6" />
            </Field.Root>
            <PaneledWorkspaceAiChat v-else-if="props.applicationShell && chatTitles.includes(selected)"
              v-model="conversations[workspace][selected]" :namespace="workspace" :runs="[]" />
            <ul v-else-if="props.applicationShell && (selected === 'Library' || selected === 'Inbox')" class="sidebar-hover-demo__directory">
              <li v-for="page in selected === 'Library' ? pages : inbox.groups[0].items" :key="page">
                <Button variant="ghost" @click="navigate(page, context.setMobileOpen)">{{ page }}</Button>
              </li>
            </ul>
            <template v-else-if="props.applicationShell">
              <p>Keep project data, decisions, and review notes together in the {{ workspace }} workspace.</p>
              <dl class="sidebar-hover-demo__brief"><div><dt>Owner</dt><dd>{{ profile }}</dd></div><div><dt>Status</dt><dd>In review</dd></div><div><dt>Next review</dt><dd>29 October 2026</dd></div></dl>
              <h3>Before you start</h3>
              <p>Confirm the geometry revision and agree on the operating conditions with your team. Keep the source files with the project so each simulation uses the same inputs.</p>
              <h3>Next steps</h3>
              <ol><li>Review the project requirements and assign an owner.</li><li>Prepare the geometry and record the mesh settings.</li><li>Share the first results with the team for review.</li></ol>
              <Button variant="secondary" size="sm" :icon="Search" @click="search(false, $event)">Find a workspace page</Button>
            </template>
            <template v-else>
              <p>Collapse the sidebar. Hover over the header toggle to reveal it, then click to pin it open.</p>
              <p>The temporary panel leaves this reading column in place. Move away to hide it, or press Escape.</p>
              <output aria-live="polite">{{ context.isMobile ? 'Mobile drawer' : context.state }} · {{ requests }} open requests</output>
              <div class="sidebar-hover-demo__controls">
                <Button variant="secondary" size="sm" @click="locked = !locked">{{ locked ? 'Unlock state' : 'Lock state' }}</Button>
                <Button variant="secondary" size="sm" @click="end = !end">Change side</Button>
                <Button variant="secondary" size="sm" @click="rtl = !rtl">{{ rtl ? 'Use LTR' : 'Use RTL' }}</Button>
              </div>
            </template>
          </article>
        </template>
      </AppShell.Root>
    </DirectionProvider>
  </div>
</template>

<style src="./sidebar-hover-demo.css"></style>
