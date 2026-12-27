<script setup lang="ts">
import { useId } from "vue";
import type { SettingsDialogRowProps, SettingsDialogRowSlots } from "./settings-dialog";

defineOptions({ inheritAttrs: false });
defineProps<SettingsDialogRowProps>();
const slots = defineSlots<SettingsDialogRowSlots>();
const labelId = useId();
const descriptionId = useId();
</script>

<template>
  <div v-bind="$attrs" class="kappa-settings-dialog__row" data-slot="settings-dialog-row">
    <div class="kappa-settings-dialog__text">
      <div :id="labelId" class="kappa-settings-dialog__label"><slot name="label">{{ label }}</slot></div>
      <div v-if="slots.description || description" :id="descriptionId" class="kappa-settings-dialog__hint">
        <slot name="description">{{ description }}</slot>
      </div>
    </div>
    <div v-if="slots.default" class="kappa-settings-dialog__control">
      <slot :label-id="labelId" :description-id="slots.description || description ? descriptionId : undefined" />
    </div>
  </div>
</template>

<style src="./settings-dialog.css"></style>
