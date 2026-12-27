<script setup lang="ts">
import { ref } from "vue";
import { Button } from "@dicehub/kappa/components/button";
import { NativeSelect } from "@dicehub/kappa/components/native-select";
import { SettingsDialog } from "@dicehub/kappa/components/settings-dialog";
import { Switch } from "@dicehub/kappa/components/switch";

const groups = [{
  label: "Workspace",
  items: [
    { value: "runs", label: "Runs", keywords: ["units"] },
    { value: "updates", label: "Updates" },
  ],
}];
const units = ref("Metric");
const email = ref(true);
</script>

<template>
  <SettingsDialog.Root>
    <SettingsDialog.Trigger as-child>
      <Button>Workspace settings</Button>
    </SettingsDialog.Trigger>
    <SettingsDialog.Content v-slot="{ page }" :groups="groups" default-value="updates">
      <SettingsDialog.Section v-if="page.value === 'runs'" title="Defaults">
        <SettingsDialog.Row v-slot="{ labelId }" label="Units">
          <NativeSelect v-model="units" :aria-labelledby="labelId">
            <option>Metric</option>
            <option>Imperial</option>
          </NativeSelect>
        </SettingsDialog.Row>
      </SettingsDialog.Section>
      <SettingsDialog.Section v-else title="Notifications">
        <SettingsDialog.Row v-slot="{ labelId }" label="Email me when a run ends">
          <Switch.Root v-model:checked="email" :ids="{ label: labelId }">
            <Switch.Control />
          </Switch.Root>
        </SettingsDialog.Row>
      </SettingsDialog.Section>
    </SettingsDialog.Content>
  </SettingsDialog.Root>
</template>
