<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref, watch } from "vue";
import DialogContent from "../dialog/DialogContent.vue";
import DialogTitle from "../dialog/DialogTitle.vue";
import SettingsDialogNavigation from "./SettingsDialogNavigation.vue";
import {
  SETTINGS_DIALOG_DEFAULT_LABELS,
  SETTINGS_DIALOG_DEFAULT_VARIANT,
  settingsDestinations,
  type SettingsDialogContentEmits,
  type SettingsDialogContentProps,
  type SettingsDialogContentSlots,
} from "./settings-dialog";

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<SettingsDialogContentProps>(), {
  variant: SETTINGS_DIALOG_DEFAULT_VARIANT,
  teleport: true,
  teleportTo: "body",
});
const emit = defineEmits<SettingsDialogContentEmits>();
const slots = defineSlots<SettingsDialogContentSlots>();

const labels = computed(() => ({
  ...SETTINGS_DIALOG_DEFAULT_LABELS,
  ...Object.fromEntries(Object.entries(props.labels ?? {}).filter(([, label]) => label !== undefined)),
}));
const destinations = computed(() => settingsDestinations(props.groups));
// A bound model can start at undefined while a parent defers navigation.
const bindings = getCurrentInstance()?.vnode.props ?? {};
const controlled = Object.hasOwn(bindings, "modelValue") || Object.hasOwn(bindings, "model-value");
const selected = ref(props.defaultValue);
const active = computed(() => {
  const value = controlled ? props.modelValue ?? props.defaultValue : selected.value;
  const match = destinations.value.find(({ page }) => page.value === value && !page.disabled);
  return match ?? destinations.value.find(({ page }) => !page.disabled);
});
const panel = ref<HTMLElement>();

function select(value: string) {
  const page = destinations.value.find((entry) => entry.page.value === value)?.page;
  if (!page || page.disabled || page.value === active.value?.page.value) return;
  if (!controlled) selected.value = value;
  emit("update:modelValue", value);
  emit("valueChange", page);
}

watch(() => active.value?.page.value, async () => {
  const region = panel.value;
  if (!region) return;
  const doc = region.ownerDocument;
  const hadFocus = region.contains(doc.activeElement);
  await nextTick();
  if (region !== panel.value) return;
  region.scrollTo({ top: 0, behavior: "instant" });
  if (hadFocus && doc.activeElement === doc.body) region.focus({ preventScroll: true });
});
</script>

<template>
  <DialogContent
    v-bind="$attrs"
    class="kappa-settings-dialog"
    :data-variant="props.variant"
    :close-label="labels.close"
    :teleport="props.teleport"
    :teleport-to="props.teleportTo"
  >
    <DialogTitle as-child>
      <span class="kappa-settings-dialog__name">{{ labels.dialog }}</span>
    </DialogTitle>
    <div class="kappa-settings-dialog__frame" data-slot="settings-dialog-frame">
      <SettingsDialogNavigation
        :groups="props.groups"
        :destinations="destinations"
        :active="active"
        :labels="labels"
        @select="select"
        @focus-page="panel?.focus({ preventScroll: true })"
      >
        <template v-if="slots.identity" #identity><slot name="identity" /></template>
      </SettingsDialogNavigation>
      <div
        ref="panel"
        class="kappa-settings-dialog__panel"
        data-slot="settings-dialog-panel"
        role="region"
        :aria-label="active?.page.label ?? labels.empty"
        tabindex="0"
      >
        <div class="kappa-settings-dialog__page">
          <template v-if="active">
            <header class="kappa-settings-dialog__header">
              <h2 class="kappa-settings-dialog__title" aria-live="polite">{{ active.page.label }}</h2>
              <div v-if="slots.description || active.page.description" class="kappa-settings-dialog__description">
                <slot name="description" :page="active.page">{{ active.page.description }}</slot>
              </div>
            </header>
            <div :key="active.page.value" class="kappa-settings-dialog__body">
              <slot :page="active.page" />
            </div>
          </template>
          <div v-else role="status"><slot name="empty">{{ labels.empty }}</slot></div>
        </div>
      </div>
      <footer v-if="slots.actions" class="kappa-settings-dialog__actions" data-slot="settings-dialog-actions">
        <slot name="actions" :page="active?.page" />
      </footer>
    </div>
  </DialogContent>
</template>

<style src="./settings-dialog.css"></style>
