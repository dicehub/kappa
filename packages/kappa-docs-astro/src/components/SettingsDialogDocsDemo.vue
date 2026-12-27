<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Building2, Cpu, Maximize, RotateCcw, Settings2 } from "@lucide/vue";
import { Avatar } from "@dicehub/kappa/components/avatar";
import { Badge } from "@dicehub/kappa/components/badge";
import { Button } from "@dicehub/kappa/components/button";
import { Dialog } from "@dicehub/kappa/components/dialog";
import { Field } from "@dicehub/kappa/components/field";
import { Meter } from "@dicehub/kappa/components/meter";
import { SettingsDialog } from "@dicehub/kappa/components/settings-dialog";
import { Switch } from "@dicehub/kappa/components/switch";
import { ToggleGroup } from "@dicehub/kappa/components/toggle-group";
import { members, runDefaults, settingsGroups } from "../data/settings-dialog-demo";
import { creditAmount, runningJobs, workspaceCompute } from "./paneled-workspace-compute";
import SettingsDialogDemoSelect from "./SettingsDialogDemoSelect.vue";

const activeRuns = runningJobs(workspaceCompute.Engineering.runs);
const activeCpus = activeRuns.reduce((total, run) => total + run.cpus, 0);
const open = ref(false);
const trigger = ref<string | null>(null);
const editingName = ref(false);
const fullName = ref("");
const resetting = ref(false);
let saved = {
  ...runDefaults,
  name: "Alex Morgan",
  theme: "Use site theme",
  notifySuccess: false,
  notifyFailure: true,
  runAccess: "Editors and owners",
  shareAccess: "Owners only",
};
const draft = ref({ ...saved });
const theme = computed(() => draft.value.theme === "Use site theme" ? undefined : draft.value.theme.toLowerCase());
const cpuHours = computed(() => Number(draft.value.cpus) * Number.parseInt(draft.value.hours, 10));
const centsPerCpuHour = 7.5;

watch(open, (isOpen) => {
  if (isOpen) draft.value = { ...saved };
});

function save() {
  saved = { ...draft.value };
  open.value = false;
}

function applyName() {
  draft.value.name = fullName.value.trim();
  editingName.value = false;
}
</script>

<template>
  <SettingsDialog.Root v-model:open="open" v-model:trigger-value="trigger">
    <div class="settings-dialog-demo__triggers">
      <SettingsDialog.Trigger value="compact" as-child>
        <Button variant="outline" :icon="Settings2">Compact settings</Button>
      </SettingsDialog.Trigger>
      <SettingsDialog.Trigger value="fullscreen" as-child>
        <Button variant="outline" :icon="Maximize">Full-screen settings</Button>
      </SettingsDialog.Trigger>
    </div>
    <SettingsDialog.Content
      :groups="settingsGroups"
      :variant="trigger === 'fullscreen' ? 'fullscreen' : 'compact'"
      :data-kappa-theme="theme"
      class="settings-dialog-demo"
    >
      <template #identity>
        <div class="settings-dialog-demo__workspace">
          <span><Building2 :size="19" aria-hidden="true" /></span>
          <div><strong>Engineering</strong><small>Pro plan · 12 members</small></div>
        </div>
      </template>
      <template #default="{ page }">
        <template v-if="page.value === 'runs'">
          <SettingsDialog.Section title="Compute">
            <SettingsDialog.Row
              v-slot="{ labelId, descriptionId }"
              label="vCPUs per run"
              description="Assign virtual CPUs to the solver."
            >
              <ToggleGroup.Root
                :model-value="[draft.cpus]"
                :aria-labelledby="labelId"
                :aria-describedby="descriptionId"
                spacing="none"
                variant="outline"
                :deselectable="false"
                @update:model-value="draft.cpus = $event[0]"
              >
                <ToggleGroup.Item v-for="count in ['8', '16', '32', '64']" :key="count" :value="count">
                  {{ count }}
                </ToggleGroup.Item>
              </ToggleGroup.Root>
            </SettingsDialog.Row>
            <SettingsDialogDemoSelect
              v-model="draft.hours"
              label="Time limit"
              description="Stop the solver if the run takes longer."
              :items="['1 hour', '2 hours', '4 hours', '8 hours']"
            />
            <div class="settings-dialog-demo__cost">
              <Cpu :size="20" aria-hidden="true" />
              <div>
                <strong>Maximum cost per run</strong>
                <small>{{ cpuHours }} vCPU-hours at ${{ centsPerCpuHour / 100 }} each</small>
              </div>
              <output aria-label="Maximum cost">{{ creditAmount(cpuHours * centsPerCpuHour) }}</output>
            </div>
          </SettingsDialog.Section>
          <SettingsDialog.Section title="Results">
            <SettingsDialog.Row
              v-slot="{ labelId }"
              label="Save checkpoints"
              description="Keep the latest solver state so you can resume an interrupted run."
            >
              <Switch.Root v-model:checked="draft.checkpoints" :ids="{ label: labelId }"><Switch.Control /></Switch.Root>
            </SettingsDialog.Row>
            <SettingsDialogDemoSelect
              v-model="draft.interval"
              label="Output interval"
              description="Write result fields for post-processing."
              :items="['50 iterations', '100 iterations', '250 iterations', '500 iterations']"
            />
          </SettingsDialog.Section>
        </template>

        <template v-else-if="page.value === 'limits'">
          <Meter label="Active vCPUs" :value="activeCpus" :max="256" :value-text="activeCpus + ' / 256'" />
          <Meter label="Concurrent runs" :value="activeRuns.length" :max="8" :value-text="activeRuns.length + ' / 8'" />
          <SettingsDialog.Section title="Running simulations">
            <SettingsDialog.Row v-for="run in activeRuns" :key="run.id" :label="run.name" :description="run.id">
              {{ run.cpus }} vCPUs
            </SettingsDialog.Row>
          </SettingsDialog.Section>
        </template>

        <SettingsDialog.Section v-else-if="page.value === 'members'" title="Vega project">
          <SettingsDialog.Row v-for="member in members" :key="member.name" :label="member.name">
            <template #label>
              <Avatar.Root size="sm">
                <Avatar.Image :src="'/avatars/' + member.image + '.webp'" alt="" />
                <Avatar.Fallback>{{ member.name[0] }}</Avatar.Fallback>
              </Avatar.Root>
              {{ member.role === 'Owner' ? draft.name : member.name }}
            </template>
            <Badge variant="outline">{{ member.role }}</Badge>
          </SettingsDialog.Row>
        </SettingsDialog.Section>

        <SettingsDialog.Section v-else-if="page.value === 'permissions'" title="Project roles">
          <SettingsDialogDemoSelect v-model="draft.runAccess" label="Start runs" :items="['Owners only', 'Editors and owners']" />
          <SettingsDialogDemoSelect v-model="draft.shareAccess" label="Share results" :items="['Owners only', 'Editors and owners', 'All members']" />
        </SettingsDialog.Section>

        <SettingsDialog.Section v-else-if="page.value === 'keys'" title="Active integrations">
          <SettingsDialog.Row label="Simulation CI" description="Run simulations">Last used today</SettingsDialog.Row>
          <SettingsDialog.Row label="Results exporter" description="Read results">Last used yesterday</SettingsDialog.Row>
        </SettingsDialog.Section>

        <SettingsDialog.Section v-else-if="page.value === 'profile'" title="Member details">
          <SettingsDialog.Row label="Full name" :description="draft.name">
            <Dialog.Root v-model:open="editingName" @open-change="fullName = draft.name">
              <Dialog.Trigger as-child><Button variant="outline">Edit name</Button></Dialog.Trigger>
              <Dialog.Content :data-kappa-theme="theme">
                <Dialog.Title>Edit full name</Dialog.Title>
                <form @submit.prevent="applyName">
                  <Field.Root required>
                    <Field.Label>Full name</Field.Label>
                    <Field.Input v-model="fullName" :maxlength="64" required />
                  </Field.Root>
                  <Dialog.Footer class="settings-dialog-demo__editor-actions">
                    <Dialog.Close as-child><Button variant="ghost">Cancel</Button></Dialog.Close>
                    <Button type="submit" variant="primary" :disabled="!fullName.trim()">Save</Button>
                  </Dialog.Footer>
                </form>
              </Dialog.Content>
            </Dialog.Root>
          </SettingsDialog.Row>
          <SettingsDialog.Row label="Email">alex@example.test</SettingsDialog.Row>
        </SettingsDialog.Section>

        <SettingsDialog.Section v-else-if="page.value === 'appearance'" title="Display">
          <SettingsDialogDemoSelect
            v-model="draft.theme"
            label="Theme"
            description="Preview the theme in this dialog."
            :items="['Use site theme', 'Light', 'Dark']"
          />
        </SettingsDialog.Section>

        <SettingsDialog.Section v-else-if="page.value === 'notifications'" title="Email me when">
          <SettingsDialog.Row v-slot="{ labelId }" label="A run finishes successfully">
            <Switch.Root v-model:checked="draft.notifySuccess" :ids="{ label: labelId }"><Switch.Control /></Switch.Root>
          </SettingsDialog.Row>
          <SettingsDialog.Row v-slot="{ labelId }" label="A run fails or reaches its time limit">
            <Switch.Root v-model:checked="draft.notifyFailure" :ids="{ label: labelId }"><Switch.Control /></Switch.Root>
          </SettingsDialog.Row>
        </SettingsDialog.Section>
      </template>

      <template #actions="{ page }">
        <Dialog.Root v-if="page?.value === 'runs'" v-model:open="resetting" role="alertdialog">
          <Dialog.Trigger as-child>
            <Button class="settings-dialog-demo__reset" variant="ghost" aria-label="Reset defaults" :icon="RotateCcw">
              <span>Reset defaults</span>
            </Button>
          </Dialog.Trigger>
          <Dialog.Content :data-kappa-theme="theme">
            <Dialog.Title>Reset run defaults?</Dialog.Title>
            <Dialog.Description>
              Restore the original compute and results settings. Save changes to apply them to new runs.
            </Dialog.Description>
            <Dialog.Footer>
              <Dialog.Close as-child><Button variant="outline">Cancel</Button></Dialog.Close>
              <Button variant="primary" @click="Object.assign(draft, runDefaults); resetting = false">Reset defaults</Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
        <SettingsDialog.Close as-child><Button variant="outline">Cancel</Button></SettingsDialog.Close>
        <Button variant="primary" @click="save">Save changes</Button>
      </template>
    </SettingsDialog.Content>
  </SettingsDialog.Root>
</template>

<style>
.settings-dialog-demo__triggers {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}
.settings-dialog-demo .kappa-select { inline-size: 9.5rem; }
.settings-dialog-demo .kappa-toggle-group {
  --kappa-toggle-group-item-selected-background: var(--kappa-selected-background);
  --kappa-toggle-group-item-selected-foreground: var(--kappa-selected-contrast);
  --kappa-toggle-group-item-selected-border: var(--kappa-selected-background);
  font-variant-numeric: tabular-nums;
}
.settings-dialog-demo .kappa-toggle-group__item { min-inline-size: 2.4rem; }
.settings-dialog-demo__workspace,
.settings-dialog-demo__cost {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  line-height: 1.4;
}
.settings-dialog-demo__workspace > span {
  display: grid;
  place-items: center;
  inline-size: 2.25rem;
  block-size: 2.25rem;
  border-radius: 0.5rem;
  background: var(--kappa-control);
  color: var(--kappa-shell-nav-emphasis);
  box-shadow: var(--kappa-panel-shadow);
}
.settings-dialog-demo__workspace small,
.settings-dialog-demo__cost small {
  display: block;
  margin-block-start: 0.125rem;
  color: var(--kappa-subtle);
  font-size: 0.75rem;
}
.settings-dialog-demo__cost {
  padding: 0.875rem 1rem;
  border-radius: 0.5rem;
  background: var(--kappa-tint);
  font-variant-numeric: tabular-nums;
}
.settings-dialog-demo__cost svg { flex: none; color: var(--kappa-accent); }
.settings-dialog-demo__cost output {
  flex: none;
  margin-inline-start: auto;
  font-size: 1.25rem;
  font-weight: 650;
  letter-spacing: -0.02em;
  white-space: nowrap;
}
.settings-dialog-demo__reset { margin-inline-end: auto; }
.settings-dialog-demo__editor-actions { margin-block-start: 1rem; }
@media (width < 26rem) {
  .settings-dialog-demo__reset .kappa-button__label,
  .settings-dialog-demo__cost svg { display: none; }
}
</style>
