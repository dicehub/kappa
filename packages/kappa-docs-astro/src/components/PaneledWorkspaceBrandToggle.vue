<script setup lang="ts">
import { Sidebar } from "@dicehub/kappa/components/sidebar";
import { Tooltip } from "@dicehub/kappa/components/tooltip";
import { computed, ref, watch } from "vue";

const props = defineProps<{ enabled: boolean; collapsed: boolean }>();
const label = computed(() => props.collapsed ? "Open sidebar" : "Close sidebar");
const pointerOver = ref(false);
watch([() => props.collapsed, () => props.enabled], () => {
  pointerOver.value = false;
});
</script>

<template>
  <slot v-if="!enabled" />
  <div v-else class="paneled-brand-toggle" :data-collapsed="collapsed || undefined">
    <div class="paneled-brand-toggle__home" :inert="collapsed" :aria-hidden="collapsed || undefined"><slot /></div>
    <Tooltip.Root :open-delay="400" :close-delay="0" :positioning="{ placement: 'right', gutter: 8 }">
      <Tooltip.Trigger as-child>
        <Sidebar.Trigger
          class="paneled-brand-toggle__button"
          :aria-label="label"
          :data-hovered="pointerOver || undefined"
          @pointerenter="pointerOver = $event.pointerType !== 'touch'"
          @pointerleave="pointerOver = false"
          @pointercancel="pointerOver = false"
        >
          <span :key="label" class="paneled-brand-toggle__surface" aria-hidden="true">
            <svg v-if="collapsed" class="paneled-brand-toggle__icon" viewBox="0 0 22 22" focusable="false">
              <path d="M9.6 3.9h2.8c2.32 0 3.05.07 3.78.44a3.6 3.6 0 0 1 1.48 1.48c.37.73.44 1.46.44 3.78v2.8c0 2.32-.07 3.05-.44 3.78a3.6 3.6 0 0 1-1.48 1.48c-.73.37-1.46.44-3.78.44H9.6c-2.32 0-3.05-.07-3.78-.44a3.6 3.6 0 0 1-1.48-1.48c-.37-.73-.44-1.46-.44-3.78V9.6c0-2.32.07-3.05.44-3.78a3.6 3.6 0 0 1 1.48-1.48c.73-.37 1.46-.44 3.78-.44Z" fill="none" stroke="currentColor" stroke-width="1.375" />
              <rect x="6.76" y="6.76" width="1.375" height="8.48" rx=".6875" />
            </svg>
            <svg v-else class="paneled-brand-toggle__icon" viewBox="0 0 22 22" focusable="false">
              <rect x="3.99" y="3.97" width="14.06" height="14.06" rx="3.55" fill="none" stroke="currentColor" stroke-width="1.52" />
              <rect class="paneled-brand-toggle__bar-out" x="6.604" y="6.604" width="1.473" height="8.791" rx=".737" />
              <rect class="paneled-brand-toggle__bar-in" x="6.604" y="6.604" width="1.473" height="8.791" rx=".737" />
              <path class="paneled-brand-toggle__chevron" d="m13.48 9.17-2.75 1.85 2.75 1.85" fill="none" stroke="currentColor" stroke-width="1.52" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
            </svg>
          </span>
        </Sidebar.Trigger>
      </Tooltip.Trigger>
      <Tooltip.Content :show-arrow="false">{{ label }}</Tooltip.Content>
    </Tooltip.Root>
  </div>
</template>

<style src="./paneled-workspace-brand-toggle.css"></style>
<style src="./paneled-workspace-sidebar-motion.css"></style>
