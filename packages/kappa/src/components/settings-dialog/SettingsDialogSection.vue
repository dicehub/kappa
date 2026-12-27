<script setup lang="ts">
import { useId } from "vue";
import type { SettingsDialogSectionProps, SettingsDialogSectionSlots } from "./settings-dialog";

defineOptions({ inheritAttrs: false });
defineProps<SettingsDialogSectionProps>();
defineSlots<SettingsDialogSectionSlots>();
const titleId = useId();
</script>

<template>
  <section :aria-labelledby="titleId" v-bind="$attrs" class="kappa-settings-dialog__section" data-slot="settings-dialog-section">
    <h3 :id="titleId" class="kappa-settings-dialog__section-title">{{ title }}</h3>
    <slot />
  </section>
</template>

<style src="./settings-dialog.css"></style>
