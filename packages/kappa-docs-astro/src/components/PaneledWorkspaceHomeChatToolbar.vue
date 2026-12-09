<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { Sidebar } from "@dicehub/kappa/components/sidebar";
import { ToggleGroup } from "@dicehub/kappa/components/toggle-group";
import { Tooltip } from "@dicehub/kappa/components/tooltip";
import { House, MessageCircle } from "@lucide/vue";

defineProps<{ isMobile: boolean; collapsed: boolean }>();
const chatSelected = defineModel<boolean>({ required: true });
const switchLabel = computed(() => chatSelected.value ? "Chat · Switch to Home" : "Home · Switch to Chat");
const options = [{ label: "Home", icon: House }, { label: "Chat", icon: MessageCircle }];
const toolbarSpace = ref<HTMLElement>();
const wide = ref(false);
let observer: ResizeObserver;
onMounted(() => {
  observer = new ResizeObserver(([entry]) => { wide.value = entry.contentRect.width >= 256; });
  observer.observe(toolbarSpace.value!);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="toolbarSpace" class="paneled-home-chat-space" :data-collapsed="collapsed || undefined">
    <Sidebar.MenuButton v-if="collapsed" :icon="chatSelected ? MessageCircle : House"
      :aria-label="switchLabel" :tooltip="switchLabel" @click="chatSelected = !chatSelected" />
    <ToggleGroup.Root v-else class="paneled-home-chat" aria-label="Workspace navigation mode"
      :model-value="[chatSelected ? 'Chat' : 'Home']" :deselectable="false"
      @update:model-value="chatSelected = $event.includes('Chat')">
      <ToggleGroup.Context v-slot="group">
        <Tooltip.Root v-for="option in options" :key="option.label" :disabled="wide || group.value.includes(option.label)"
          :ids="{ trigger: group.getItemProps({ value: option.label }).id }">
          <ToggleGroup.Item :value="option.label" as-child>
            <Tooltip.Trigger as-child><button type="button" :aria-label="option.label">
              <component :is="option.icon" aria-hidden="true" />
              <span v-if="wide || group.value.includes(option.label)">{{ option.label }}</span>
            </button></Tooltip.Trigger>
          </ToggleGroup.Item>
          <Tooltip.Content :teleport="!isMobile">{{ option.label }}</Tooltip.Content>
        </Tooltip.Root>
      </ToggleGroup.Context>
    </ToggleGroup.Root>
  </div>
</template>

<style>
.paneled-home-chat-space { display: flex; flex: 1; min-inline-size: 0; }
.paneled-home-chat-space[data-collapsed] { flex: none; flex-direction: column; align-items: center; }
.paneled-home-chat-space[data-collapsed]::after {
  content: "";
  inline-size: 1.25rem;
  margin-block-start: 0.5rem;
  border-block-start: 1px solid var(--kappa-shell-menu-divider);
}
.kappa-toggle-group.paneled-home-chat {
  --kappa-toggle-group-item-selected-background: var(--kappa-shell-nav-highlight);
  --kappa-toggle-group-item-selected-foreground: var(--kappa-shell-nav-emphasis);
  --kappa-toggle-group-item-hover-background: var(--kappa-shell-nav-highlight);
}
.paneled-home-chat .kappa-toggle-group__item { padding-inline: 0.5rem; font-size: 0.875rem; font-weight: 500; }
.kappa-sidebar[data-mobile] .paneled-home-chat { --kappa-toggle-group-item-size: 2.75rem; }
</style>
