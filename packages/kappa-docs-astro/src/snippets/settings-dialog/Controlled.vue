<script setup lang="ts">
import { ref, watch } from "vue";
import { Button } from "@dicehub/kappa/components/button";
import { NativeSelect } from "@dicehub/kappa/components/native-select";
import { SettingsDialog } from "@dicehub/kappa/components/settings-dialog";
import { Switch } from "@dicehub/kappa/components/switch";

const open = ref(false);
const current = ref("alerts");
const pages = [
  { value: "runs", label: "Run defaults", keywords: ["logs"] },
  { value: "alerts", label: "Notifications", keywords: ["email"] },
];
const groups = [{ label: "Simulations", items: pages }];
let saved: Record<string, boolean> = { runs: true, alerts: false };
const draft = ref({ ...saved });

watch(open, (isOpen) => {
  if (isOpen) draft.value = { ...saved };
});

function save() {
  saved = { ...draft.value };
  open.value = false;
}
</script>

<template>
  <SettingsDialog.Root v-model:open="open">
    <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem">
      <NativeSelect v-model="current" aria-label="Page to open">
        <option v-for="page in pages" :key="page.value" :value="page.value">{{ page.label }}</option>
      </NativeSelect>
      <SettingsDialog.Trigger as-child><Button>Simulation settings</Button></SettingsDialog.Trigger>
    </div>
    <SettingsDialog.Content v-model="current" :groups="groups" variant="fullscreen">
      <template #identity>Engineering workspace</template>
      <template #default="{ page }">
        <SettingsDialog.Row
          v-slot="{ labelId }"
          :label="page.value === 'runs' ? 'Keep solver logs' : 'Email me when a run fails'"
        >
          <Switch.Root v-model:checked="draft[page.value]" :ids="{ label: labelId }">
            <Switch.Control />
          </Switch.Root>
        </SettingsDialog.Row>
      </template>
      <template #actions="{ page }">
        <SettingsDialog.Close as-child><Button variant="outline">Cancel</Button></SettingsDialog.Close>
        <Button variant="primary" :disabled="!page" @click="save">Save changes</Button>
      </template>
    </SettingsDialog.Content>
  </SettingsDialog.Root>
</template>
