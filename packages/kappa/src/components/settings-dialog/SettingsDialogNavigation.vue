<script setup lang="ts">
import { useDialogContext } from "@ark-ui/vue/dialog";
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { Button } from "../button";
import { Dropdown } from "../dropdown";
import { Sidebar } from "../sidebar";
import SettingsDialogSearch from "./SettingsDialogSearch.vue";
import { isSettingsBranch, type SettingsDestination, type SettingsDialogGroup, type SettingsDialogLabels } from "./settings-dialog";

const props = defineProps<{
  groups: readonly SettingsDialogGroup[];
  destinations: SettingsDestination[];
  active?: SettingsDestination;
  labels: SettingsDialogLabels;
}>();
const emit = defineEmits<{ select: [value: string]; focusPage: [] }>();
const dialog = useDialogContext();
const navigation = ref<HTMLElement>();
const mobile = ref(false);
const expanded = ref(new Set<string>());
let media: MediaQueryList | undefined;

const menuGroups = computed(() => props.groups.map(group => ({
  label: group.label,
  entries: props.destinations.filter(entry => entry.group === group),
})).filter(group => group.entries.length));

function menuLabel({ branch, page }: SettingsDestination) {
  return branch ? `${branch.label} / ${page.label}` : page.label;
}

function updateLayout() {
  const root = navigation.value;
  const focus = root?.ownerDocument.activeElement;
  const restore = focus && root?.contains(focus) && !focus.closest(".kappa-settings-dialog__search");
  mobile.value = Boolean(media?.matches);
  if (restore) void nextTick(() => {
    const target = mobile.value ? ".kappa-settings-dialog__picker" : ".kappa-settings-dialog__search input";
    root?.querySelector<HTMLElement>(target)?.focus();
  });
}

onMounted(() => {
  media = window.matchMedia("(width < 48rem)");
  updateLayout();
  media.addEventListener("change", updateLayout);
});
onUnmounted(() => media?.removeEventListener("change", updateLayout));

async function revealActivePage() {
  if (!dialog.value.open || mobile.value) return;
  if (props.active?.branch) expanded.value.add(props.active.branch.value);
  await nextTick();
  navigation.value?.querySelector('.kappa-sidebar [aria-current="page"]')?.scrollIntoView({ block: "nearest" });
}

async function selectSearchResult(value: string) {
  if (value === props.active?.page.value) void revealActivePage();
  else emit("select", value);
  await nextTick();
  // Ark restores combobox focus on the next frame. Move on only for an accepted result.
  requestAnimationFrame(() => {
    if (dialog.value.open && props.active?.page.value === value &&
        navigation.value?.querySelector(".kappa-settings-dialog__search:focus-within")) {
      emit("focusPage");
    }
  });
}

watch([() => dialog.value.open, () => props.active?.page.value, () => props.active?.branch?.value, mobile],
  revealActivePage, { immediate: true });
</script>

<template>
  <div ref="navigation" class="kappa-settings-dialog__navigation">
    <div v-if="!mobile && $slots.identity" class="kappa-settings-dialog__identity">
      <slot name="identity" />
    </div>
    <SettingsDialogSearch :destinations="destinations" :labels="labels" @select="selectSearchResult" />
    <Dropdown.Root
      v-if="mobile"
      :aria-label="labels.navigation"
      :positioning="{ placement: 'bottom-start', sameWidth: true, gutter: 4, fitViewport: true }"
      lazy-mount
      unmount-on-exit
      @select="emit('select', $event.value)"
    >
      <Dropdown.Trigger as-child>
        <Button class="kappa-settings-dialog__picker" size="lg" variant="outline" :data-autofocus="active ? '' : undefined" :disabled="!active" :icon="active?.page.icon ?? active?.branch?.icon">
          <span class="kappa-settings-dialog__current">{{ active ? menuLabel(active) : labels.empty }}</span>
          <Dropdown.Indicator />
        </Button>
      </Dropdown.Trigger>
      <Dropdown.Content :teleport="false" class="kappa-settings-dialog__menu">
        <Dropdown.Group v-for="group in menuGroups" :key="group.label">
          <Dropdown.Label>{{ group.label }}</Dropdown.Label>
          <Dropdown.Item
            v-for="entry in group.entries"
            :key="entry.page.value"
            :value="entry.page.value"
            :value-text="entry.page.label"
            :disabled="entry.page.disabled"
            :selected="entry.page.value === active?.page.value"
            :aria-current="entry.page.value === active?.page.value ? 'page' : undefined"
            :icon="entry.page.icon ?? entry.branch?.icon"
          >
            <Dropdown.ItemText>{{ menuLabel(entry) }}</Dropdown.ItemText>
          </Dropdown.Item>
        </Dropdown.Group>
      </Dropdown.Content>
    </Dropdown.Root>
    <Sidebar.Provider v-else collapsible="none" :mobile-breakpoint="0" width="100%">
      <Sidebar.Root :label="labels.navigation">
        <Sidebar.Content role="presentation" :aria-label="undefined" :tabindex="undefined">
          <Sidebar.Group v-for="group in groups" :key="group.label" role="group" :aria-label="group.label">
            <Sidebar.GroupLabel>
              <span>{{ group.label }}</span>
              <span v-if="group.description" :title="group.description">{{ group.description }}</span>
            </Sidebar.GroupLabel>
            <Sidebar.Menu>
              <Sidebar.MenuItem v-for="item in group.items" :key="item.value">
                <Sidebar.Collapsible
                  v-if="isSettingsBranch(item)"
                  :open="expanded.has(item.value)"
                  @update:open="$event ? expanded.add(item.value) : expanded.delete(item.value)"
                >
                  <Sidebar.CollapsibleTrigger>
                    <component :is="item.icon" v-if="item.icon" aria-hidden="true" />
                    <Sidebar.MenuLabel>{{ item.label }}</Sidebar.MenuLabel>
                    <Sidebar.MenuChevron />
                  </Sidebar.CollapsibleTrigger>
                  <Sidebar.CollapsibleContent>
                    <Sidebar.MenuSub>
                      <Sidebar.MenuSubItem v-for="child in item.children" :key="child.value">
                        <Sidebar.MenuButton
                          :active="child.value === active?.page.value"
                          :disabled="child.disabled"
                          :icon="child.icon"
                          @click="emit('select', child.value)"
                        >{{ child.label }}</Sidebar.MenuButton>
                      </Sidebar.MenuSubItem>
                    </Sidebar.MenuSub>
                  </Sidebar.CollapsibleContent>
                </Sidebar.Collapsible>
                <Sidebar.MenuButton
                  v-else
                  :active="item.value === active?.page.value"
                  :disabled="item.disabled"
                  :icon="item.icon"
                  @click="emit('select', item.value)"
                >{{ item.label }}</Sidebar.MenuButton>
              </Sidebar.MenuItem>
            </Sidebar.Menu>
          </Sidebar.Group>
        </Sidebar.Content>
      </Sidebar.Root>
    </Sidebar.Provider>
  </div>
</template>
