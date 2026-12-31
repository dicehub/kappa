<script setup lang="ts">
import CommandPaletteDialog from "../../components/command-palette/CommandPaletteDialog.vue";
defineProps<{ open: boolean }>();
const emit = defineEmits<{ "update:open": [value: boolean] }>();
</script>
<template><CommandPaletteDialog :open="open" class="kappa-app-shell__search-dialog" @update:open="emit('update:open', $event)"><slot /></CommandPaletteDialog></template>
<style src="./app-shell-search.css"></style>
