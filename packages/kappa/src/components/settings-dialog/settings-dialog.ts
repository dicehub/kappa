import type { Component, VNodeChild } from "vue";
import type { DialogContentProps } from "../dialog";

export type {
  DialogProps as SettingsDialogProps,
  DialogRootProps as SettingsDialogRootProps,
  DialogEmits as SettingsDialogEmits,
  DialogSlots as SettingsDialogSlots,
  DialogTriggerProps as SettingsDialogTriggerProps,
  DialogCloseProps as SettingsDialogCloseProps,
} from "../dialog";

export const SETTINGS_DIALOG_VARIANTS = ["compact", "fullscreen"] as const;
export type SettingsDialogVariant = (typeof SETTINGS_DIALOG_VARIANTS)[number];
export const SETTINGS_DIALOG_DEFAULT_VARIANT = "compact" satisfies SettingsDialogVariant;

export interface SettingsDialogPage {
  /** Unique across groups, including nested pages. */
  value: string;
  label: string;
  icon?: Component;
  description?: string;
  keywords?: readonly string[];
  disabled?: boolean;
}

export interface SettingsDialogBranch {
  value: string;
  label: string;
  icon?: Component;
  children: readonly SettingsDialogPage[];
}

export interface SettingsDialogGroup {
  label: string;
  description?: string;
  items: readonly (SettingsDialogPage | SettingsDialogBranch)[];
}

export const SETTINGS_DIALOG_DEFAULT_LABELS = {
  dialog: "Settings",
  navigation: "Settings pages",
  search: "Search settings",
  noResults: "No matching settings",
  empty: "No settings available",
  close: "Close settings",
};

export type SettingsDialogLabels = typeof SETTINGS_DIALOG_DEFAULT_LABELS;

export interface SettingsDialogContentProps extends Pick<DialogContentProps, "teleport" | "teleportTo"> {
  groups: readonly SettingsDialogGroup[];
  /** Desktop layout. Both variants fill the viewport on mobile. */
  variant?: SettingsDialogVariant;
  /** Selected page. The dialog's open state lives on Root. */
  modelValue?: string;
  defaultValue?: string;
  labels?: Partial<SettingsDialogLabels>;
}

export type SettingsDialogContentEmits = {
  "update:modelValue": [value: string];
  valueChange: [page: SettingsDialogPage];
};

export interface SettingsDialogContentSlots {
  /** Workspace or account context above desktop navigation. */
  identity?: () => VNodeChild;
  /** Stays visible when the page scrolls, including in the empty state. */
  actions?: (context: { page: SettingsDialogPage | undefined }) => VNodeChild;
  default?: (context: { page: SettingsDialogPage }) => VNodeChild;
  description?: (context: { page: SettingsDialogPage }) => VNodeChild;
  empty?: () => VNodeChild;
}

export interface SettingsDialogSectionProps {
  title: string;
}

export interface SettingsDialogSectionSlots {
  default?: () => VNodeChild;
}

export interface SettingsDialogRowProps {
  label: string;
  description?: string;
}

export interface SettingsDialogRowSlots {
  label?: () => VNodeChild;
  description?: () => VNodeChild;
  default?: (context: { labelId: string; descriptionId?: string }) => VNodeChild;
}

export function isSettingsBranch(item: SettingsDialogPage | SettingsDialogBranch): item is SettingsDialogBranch {
  return "children" in item && Array.isArray(item.children);
}

/** Navigation, mobile menu and search share the same ordered set of destinations. */
export function settingsDestinations(groups: readonly SettingsDialogGroup[]) {
  return groups.flatMap((group) => group.items.flatMap((item) => {
    const branch = isSettingsBranch(item) ? item : undefined;
    const pages: readonly SettingsDialogPage[] = branch?.children ?? [item];
    return pages.map((page) => ({ page, group, branch }));
  }));
}

export type SettingsDestination = ReturnType<typeof settingsDestinations>[number];
