import DialogRoot from "../dialog/Dialog.vue";
import DialogClose from "../dialog/DialogClose.vue";
import DialogTrigger from "../dialog/DialogTrigger.vue";
import SettingsDialogContent from "./SettingsDialogContent.vue";
import SettingsDialogRow from "./SettingsDialogRow.vue";
import SettingsDialogSection from "./SettingsDialogSection.vue";

export const SettingsDialog = Object.assign(Object.assign({}, DialogRoot) as typeof DialogRoot, {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: SettingsDialogContent,
  Section: SettingsDialogSection,
  Row: SettingsDialogRow,
  Close: DialogClose,
});

export {
  DialogRoot as SettingsDialogRoot,
  DialogTrigger as SettingsDialogTrigger,
  DialogClose as SettingsDialogClose,
  SettingsDialogContent,
  SettingsDialogRow,
  SettingsDialogSection,
};

export {
  SETTINGS_DIALOG_DEFAULT_LABELS,
  SETTINGS_DIALOG_DEFAULT_VARIANT,
  SETTINGS_DIALOG_VARIANTS,
} from "./settings-dialog";
export type {
  SettingsDialogBranch,
  SettingsDialogCloseProps,
  SettingsDialogContentEmits,
  SettingsDialogContentProps,
  SettingsDialogContentSlots,
  SettingsDialogEmits,
  SettingsDialogGroup,
  SettingsDialogLabels,
  SettingsDialogPage,
  SettingsDialogProps,
  SettingsDialogRootProps,
  SettingsDialogRowProps,
  SettingsDialogRowSlots,
  SettingsDialogSectionProps,
  SettingsDialogSectionSlots,
  SettingsDialogSlots,
  SettingsDialogTriggerProps,
  SettingsDialogVariant,
} from "./settings-dialog";
