<script setup lang="ts">
import { ref } from "vue";
import { Dialog, DialogLayout, Button, SettingsDialog, SettingsDialogClose, type SettingsDialogVariant } from "@dicehub/kappa";
const layoutOpen = ref(false);
const variant = ref<SettingsDialogVariant>();
const current = ref("private");
const requested = ref("");
const groups = ref([{
  label: "Team",
  items: [
    { value: "private", label: "Private", disabled: true },
    { value: "overview", label: "Overview" },
    { value: "members", label: "Members", children: undefined },
  ],
}]);
const environment = ref<string>();
const pending = ref<string>();
const environments = [
  {
    label: "Environments",
    items: [
      { value: "staging", label: "Staging", children: [{ value: "staging-keys", label: "API keys" }] },
      { value: "production", label: "Production", children: [{ value: "production-keys", label: "API keys" }] },
    ],
  },
  {
    label: "Projects",
    items: Array.from({ length: 20 }, (_, i) => ({ value: `project-${i + 1}`, label: `Project ${i + 1}` })),
  },
];
</script>

<template>
  <main>
    <h1>Dialog consumer</h1>
    <Dialog.Root>
      <Dialog.Trigger as-child><Button>Open dialog</Button></Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Header><Dialog.Title>Original dialog</Dialog.Title></Dialog.Header>
        <template #close><Dialog.Close as-child><Button>Custom close</Button></Dialog.Close></template>
      </Dialog.Content>
    </Dialog.Root>
    <DialogLayout id="consumer-layout" v-model:open="layoutOpen">
      <DialogLayout.Trigger as-child><Button>Open layout</Button></DialogLayout.Trigger>
      <DialogLayout.Content>
        <DialogLayout.Header><DialogLayout.Title>Layout dialog</DialogLayout.Title></DialogLayout.Header>
        <DialogLayout.Body>Layout content</DialogLayout.Body>
      </DialogLayout.Content>
    </DialogLayout>
    <output aria-label="Layout open">{{ layoutOpen }}</output>
    <SettingsDialog>
      <SettingsDialog.Trigger as-child><Button>Open settings</Button></SettingsDialog.Trigger>
      <SettingsDialog.Content
        :groups="groups"
        :variant="variant"
        :model-value="current"
        :labels="{ dialog: 'Team settings', search: 'Find a page' }"
        @value-change="requested = $event.value"
      >
        <template #identity>Vega team</template>
        <template #default="{ page }">
          <p>Viewing {{ page.label }}</p>
          <Button v-if="requested" @click="current = requested">Go to {{ requested }}</Button>
          <Button @click="groups = []">Leave team</Button>
        </template>
        <template #empty>No team selected</template>
        <template #actions="{ page }">
          <Button v-if="page" @click="variant = variant === 'fullscreen' ? 'compact' : 'fullscreen'">
            {{ variant === 'fullscreen' ? 'Use compact layout' : 'Expand settings' }}
          </Button>
          <SettingsDialogClose as-child><Button>{{ page ? 'Close ' + page.label : 'Done' }}</Button></SettingsDialogClose>
        </template>
      </SettingsDialog.Content>
    </SettingsDialog>
    <Button @click="environment = 'project-20'">Select last project</Button>
    <SettingsDialog.Root :lazy-mount="false" :unmount-on-exit="false">
      <SettingsDialog.Trigger as-child><Button>Environment settings</Button></SettingsDialog.Trigger>
      <SettingsDialog.Content
        :groups="environments"
        :model-value="environment"
        :labels="{ dialog: undefined, search: undefined, close: undefined }"
        @update:model-value="pending = $event"
      >
        <template #default="{ page }">
          <p>Viewing {{ page.value }}</p>
          <Button v-if="pending" @click="environment = pending">Open {{ pending }}</Button>
          <Button @click="environment = undefined">Reset selection</Button>
        </template>
      </SettingsDialog.Content>
    </SettingsDialog.Root>
  </main>
</template>
