<script lang="ts">
const characters = new Intl.Segmenter(undefined, { granularity: "grapheme" });

function projectPattern(code: string) {
  let hash = 2166136261;
  for (const character of code) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);

  // Mirror three columns into five. Keep the center dot on for sparse patterns.
  const mask = (hash ^ (hash >>> 16)) | (1 << 8);
  const dots = [];
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      const bit = y * 3 + Math.min(x, 4 - x);
      if (mask & (1 << bit)) dots.push({ x, y });
    }
  }
  return { dots, hue: 145 + ((hash >>> 0) % 1000) / 10 };
}
</script>

<script setup lang="ts">
import { computed, inject } from "vue";
import { Avatar } from "@dicehub/kappa/components/avatar";
import type { WorkspaceProject } from "./paneled-workspace-projects";
import { dotMatrixProjectIconsKey } from "./use-paneled-workspace-layout";

const props = defineProps<{ project: WorkspaceProject }>();
const dotMatrix = inject(dotMatrixProjectIconsKey);
const pattern = computed(() => projectPattern(props.project.code));
const initial = computed(() => characters.segment(props.project.name.trim())[Symbol.iterator]().next().value?.segment.toUpperCase() ?? "");
// Distribute letters across 26 muted hues between sage and steel blue.
const initialHue = computed(() => 145 + ((initial.value.codePointAt(0) ?? 0) * 11 % 26) * 4);
</script>

<template>
  <Avatar.Root class="paneled-project-avatar kappa-app-shell__project-avatar" :style="{ '--kappa-project-hue': dotMatrix ? pattern.hue : initialHue }" aria-hidden="true">
    <Avatar.Image v-if="project.avatarSrc" :src="project.avatarSrc" alt="" />
    <Avatar.Fallback>
      <svg v-if="dotMatrix" class="paneled-project-avatar__dots" viewBox="-0.6 -0.6 5.2 5.2" fill="currentColor" aria-hidden="true" focusable="false">
        <circle v-for="dot in pattern.dots" :key="dot.y * 5 + dot.x" :cx="dot.x" :cy="dot.y" r=".38" :style="{ '--dot-row': dot.y }" />
      </svg>
      <template v-else>{{ initial }}</template>
    </Avatar.Fallback>
  </Avatar.Root>
</template>

<style>
.paneled-project-avatar.kappa-app-shell__project-avatar.kappa-avatar {
  --kappa-avatar-background: oklch(from color-mix(in srgb, var(--kappa-control) 90%, var(--kappa-default)) l 0.028 var(--kappa-project-hue));
  --kappa-avatar-foreground: oklch(from color-mix(in srgb, var(--kappa-default) 78%, var(--kappa-control)) l 0.055 var(--kappa-project-hue));
  --kappa-avatar-border: var(--kappa-shell-avatar-border);
}
.paneled-project-avatar.kappa-app-shell__project-avatar.kappa-avatar::after {
  border: 1px solid var(--kappa-avatar-border);
}
.paneled-project-avatar.paneled-workspace-demo__project-avatar.kappa-avatar {
  --kappa-avatar-size: 1.25rem;
}
.paneled-project-avatar.paneled-workspace-demo__project-avatar .kappa-avatar__fallback {
  font-size: 0.75rem;
}
.paneled-project-avatar__dots {
  display: block;
  inline-size: 80%;
  block-size: 80%;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  :where(a, button, [role="option"]):hover .paneled-project-avatar__dots circle {
    animation: paneled-project-dot-pulse 320ms ease-in-out calc(650ms + var(--dot-row) * 40ms);
  }
  @keyframes paneled-project-dot-pulse {
    50% { opacity: 0.35; }
  }
}
</style>
