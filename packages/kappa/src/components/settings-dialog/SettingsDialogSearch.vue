<script setup lang="ts">
import { Combobox } from "@ark-ui/vue/combobox";
import { useDialogContext } from "@ark-ui/vue/dialog";
import { useFilter } from "@ark-ui/vue/locale";
import { computed, ref, watch } from "vue";
import { Autocomplete, createAutocompleteCollection } from "../autocomplete";
import type { SettingsDestination, SettingsDialogLabels } from "./settings-dialog";

const props = defineProps<{ destinations: SettingsDestination[]; labels: SettingsDialogLabels }>();
const emit = defineEmits<{ select: [value: string] }>();
const filter = useFilter({ sensitivity: "base", usage: "search" });
const dialog = useDialogContext();
const query = ref("");
watch(() => dialog.value.open, open => {
  if (!open) query.value = "";
});
const collection = computed(() => {
  const text = query.value.trim();
  const items = props.destinations.filter(({ group, branch, page }) => {
    const terms = [group.label, branch?.label, page.label, ...(page.keywords ?? [])];
    return !text || terms.some((term) => term && filter.value.contains(term, text));
  });
  return createAutocompleteCollection({
    items,
    itemToString: ({ page }) => page.label,
    itemToValue: ({ page }) => page.value,
    isItemDisabled: ({ page }) => Boolean(page.disabled),
  });
});
</script>

<template>
  <Autocomplete.Root
    v-model:input-value="query"
    :collection="collection"
    :model-value="[]"
    class="kappa-settings-dialog__search"
    input-behavior="autohighlight"
    selection-behavior="clear"
    :scroll-to-index-fn="({ getElement }) => getElement()?.scrollIntoView({ block: 'nearest' })"
    :open-on-click="Boolean(query.trim())"
    lazy-mount
    unmount-on-exit
    @update:model-value="$event[0] && emit('select', $event[0])"
  >
    <svg class="kappa-settings-dialog__magnifier" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="6.75" cy="6.75" r="5.25" />
      <path d="m10.5 10.5 4 4" stroke-linecap="round" />
    </svg>
    <!-- Ark auto-highlights on input changes. A click reopens the unchanged query. -->
    <Combobox.Context v-slot="{ open, setHighlightValue }">
      <Autocomplete.InputGroup
        :placeholder="labels.search"
        :aria-label="labels.search"
        :maxlength="256"
        @click.capture="!open && query.trim() && collection.firstValue && setHighlightValue(collection.firstValue)"
      />
    </Combobox.Context>
    <Autocomplete.Content :teleport="false">
      <Autocomplete.Empty>{{ labels.noResults }}</Autocomplete.Empty>
      <Autocomplete.List :render-items="false">
        <Autocomplete.Item v-for="item in collection.items" :key="item.page.value" :item="item">
          {{ item.page.label }}
          <small class="kappa-settings-dialog__path">{{ item.group.label }}{{ item.branch ? ' / ' + item.branch.label : '' }}</small>
        </Autocomplete.Item>
      </Autocomplete.List>
    </Autocomplete.Content>
  </Autocomplete.Root>
</template>
