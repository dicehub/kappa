<script setup lang="ts">
import { ref } from "vue";
import { Sidebar } from "@dicehub/kappa/components/sidebar";
import { ChevronRight } from "@lucide/vue";

const props = defineProps<{ label: string; enabled: boolean; sticky?: boolean }>();
const open = defineModel<boolean>("open", { required: true });
const heading = ref<HTMLElement>();

function setOpen(value: boolean) {
  open.value = value;
  if (!value || !props.sticky) return;
  requestAnimationFrame(() => {
    const header = heading.value;
    const content = header?.nextElementSibling;
    if (!header || !content || !open.value) return;
    const offset = content.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    if (offset < 0) header.closest('[data-slot="sidebar-content"]')?.scrollBy({ top: offset });
  });
}
</script>

<template>
  <Sidebar.Collapsible v-if="enabled" :open="open" class="paneled-nav-section" :data-sticky="sticky || undefined" @update:open="setOpen">
    <div ref="heading" class="paneled-nav-section__heading paneled-workspace-demo__group-heading">
      <Sidebar.CollapsibleTrigger class="paneled-nav-section__trigger" :aria-label="`${label} section`">
        <span>{{ label }}</span><ChevronRight aria-hidden="true" />
      </Sidebar.CollapsibleTrigger>
      <slot name="action" />
    </div>
    <Sidebar.CollapsibleContent class="paneled-nav-section__content">
      <slot />
    </Sidebar.CollapsibleContent>
  </Sidebar.Collapsible>
  <slot v-else />
</template>

<style src="./paneled-workspace-nav-section.css"></style>
