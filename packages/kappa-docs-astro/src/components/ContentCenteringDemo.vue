<script setup lang="ts">
import { Slider } from "@dicehub/kappa/components/slider";
import { Check, X } from "@lucide/vue";
import { computed, ref } from "vue";

const screenWidth = 1440;
const sidebar = ref([288]);
const examples = computed(() => [
  { title: "Centered on the screen", offset: 0, icon: Check },
  { title: "Centered beside the sidebar", offset: sidebar.value[0] / 2, icon: X },
]);
</script>

<template>
  <div class="centering-demo" data-copy-ignore>
    <div class="centering-demo__examples">
      <figure v-for="example in examples" :key="example.title">
        <figcaption>
          <span><component :is="example.icon" :size="13" :stroke-width="2.5" aria-hidden="true" /></span>
          {{ example.title }}
        </figcaption>
        <svg class="centering-demo__window" :viewBox="`0 0 ${screenWidth} 756`" aria-hidden="true">
          <rect width="100%" height="120" fill="var(--docs-tint)" />
          <circle v-for="x in [48, 84, 120]" :key="x" :cx="x" cy="60" r="11" fill="currentColor" />
          <g v-if="sidebar[0]">
            <rect y="120" :width="sidebar[0]" height="636" fill="var(--docs-tint)" />
            <path :d="`M${sidebar[0]} 120v636`" stroke="var(--docs-border)" stroke-width="4" />
            <rect v-for="n in 4" :key="n" :x="sidebar[0] * 0.2" :y="130 + n * 64" :width="sidebar[0] * 0.6" height="20" rx="10" fill="currentColor" />
          </g>
          <path d="M0 120h1440" stroke="var(--docs-border)" stroke-width="4" />
          <g class="centering-demo__column" :transform="`translate(${screenWidth / 2 + example.offset} 228)`">
            <rect x="-300" width="600" height="420" rx="20" stroke="currentColor" stroke-opacity=".45" stroke-width="4" fill="var(--example-tint)" />
            <rect x="-240" y="72" width="220" height="28" rx="12" opacity=".56" />
            <rect v-for="(width, index) in [480, 480, 350]" :key="index" x="-240" :y="164 + index * 54" :width="width" height="18" rx="9" opacity=".3" />
          </g>
          <path d="M720 120v636" stroke="var(--docs-subtle)" stroke-width="5" stroke-dasharray="14 14" />
        </svg>
        <div class="centering-demo__result">
          {{ example.offset ? `${example.offset} px too far right` : `Screen center · ${screenWidth / 2} px` }}
        </div>
      </figure>
    </div>

    <Slider.Root
      v-model="sidebar"
      class="centering-demo__slider"
      :min="0"
      :max="360"
      :step="8"
      :aria-label="['Sidebar width']"
      :get-aria-value-text="({ value }) => `${value} pixels`"
    >
      <Slider.Label>Sidebar width</Slider.Label>
      <Slider.Control>
        <Slider.Track><Slider.Range /></Slider.Track>
        <Slider.Thumb :index="0"><Slider.HiddenInput /></Slider.Thumb>
      </Slider.Control>
      <Slider.ValueText>{{ sidebar[0] }} px</Slider.ValueText>
    </Slider.Root>
  </div>
</template>

<style src="./content-centering-demo.css"></style>
