<script setup lang="ts">
import { Select } from "@dicehub/kappa/components/select";
import { SettingsDialog } from "@dicehub/kappa/components/settings-dialog";

defineProps<{ label: string; description?: string; items: string[] }>();
const value = defineModel<string>({ required: true });
</script>

<template>
  <SettingsDialog.Row v-slot="{ labelId, descriptionId }" :label="label" :description="description">
    <Select.Root
      :model-value="[value]"
      :ids="{ label: labelId }"
      :items="items"
      :positioning="{ strategy: 'fixed', sameWidth: false, placement: 'bottom-end' }"
      lazy-mount
      unmount-on-exit
      @update:model-value="value = $event[0]"
    >
      <Select.Control>
        <Select.Trigger :aria-describedby="descriptionId">
          <Select.ValueText /><Select.Indicator />
        </Select.Trigger>
      </Select.Control>
      <Select.Positioner :teleport="false">
        <Select.Content>
          <Select.List v-slot="{ item }"><Select.Item :item="item">{{ item }}</Select.Item></Select.List>
        </Select.Content>
      </Select.Positioner>
    </Select.Root>
  </SettingsDialog.Row>
</template>
