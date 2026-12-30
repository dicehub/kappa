---
name: kappa-ui
description: Build Vue 3 application screens with @dicehub/kappa. Use when a task mentions Kappa UI, kappa-ui.com, or a Vue app that already uses Kappa. Choose blocks and controls for the screen, find their public imports, and adapt a documented example.
---

# Build an application with Kappa UI

Check the app's package manifest, existing layout and style imports first. For a new Vue app, install `@dicehub/kappa` and `vue@^3.5.0` with its package manager. Load both stylesheets once in the application entry point. [Installation](https://kappa-ui.com/docs/installation.md)

```ts
import "@dicehub/kappa/styles/kappa.css";
import "@dicehub/kappa/styles/theme-kappa.css";
```

## Choose the parts for the task

| What the user needs | Where to start |
| --- | --- |
| A workspace with persistent navigation | Start with the Paneled Workspace `AppShell` example. Install `@lucide/vue` for the starter icons or use the icons already in the app. If the app already has a shell, put the new page inside it. [Application Shell and Vue starters](https://kappa-ui.com/docs/blocks/appshell.md#paneled-workspace) |
| A projects page or a list of simulation runs | `ResourceListLayout` supplies the page title, actions and toolbar slots. Use `Table` for rows with column headers. Choose `DataGrid` when users need interactive columns or virtual scrolling. [List layout](https://kappa-ui.com/docs/blocks/resource-list.md) · [Table](https://kappa-ui.com/docs/components/table.md) · [Data Grid](https://kappa-ui.com/docs/components/data-grid.md) |
| An account or workspace settings form | Use `SettingsLayout` and `SettingsSection` for editable sections. Use `Field` for the label, control and validation message. [Settings](https://kappa-ui.com/docs/blocks/settings.md) · [Field](https://kappa-ui.com/docs/components/field.md) |
| Settings over the current workspace | Use `SettingsDialog` for searchable settings. Keep the compact default or set `variant="fullscreen"` on `SettingsDialog.Content` for longer forms. Both fill the screen on mobile. [Settings Dialog](https://kappa-ui.com/docs/components/settings-dialog.md) |
| A choice, a search, or an action menu | Use `Select` for a known set of values, `Combobox` when users type to narrow the choices, and `Dropdown` for a menu of actions. Use `CommandPalette` for app-wide navigation and commands. [Select](https://kappa-ui.com/docs/components/select.md) · [Combobox](https://kappa-ui.com/docs/components/combobox.md) · [Dropdown](https://kappa-ui.com/docs/components/dropdown.md) · [Command Palette](https://kappa-ui.com/docs/components/command-palette.md) |
| Pick or delete a resource | `ResourcePicker` lets users review a selection before applying it. `DeleteResource` handles confirmation, pending and error states. Supply the actual operation from the app. [Resource Picker](https://kappa-ui.com/docs/blocks/resource-picker.md) · [Delete Resource](https://kappa-ui.com/docs/blocks/delete-resource.md) |

For example, on an **All projects** page inside an existing workspace, put **New project** in the list layout's `#actions` slot, the search control in `#toolbar`, and the projects table in the default slot. Bind rows to the app's project data and link each project name to its route.

## Center the page

Center the heading and reading column on the full viewport. For embedded previews, use the whole shell. Centering in the space beside a left sidebar shifts content right by half the sidebar width. Use `content-alignment="shell"` and set `content-max-width` on `AppShell.Root` for bounded pages. Switch to a drawer before the sidebar crowds the column.

Check the column midpoint against the viewport midpoint with navigation expanded, collapsed, and resized. See [Content centering](https://kappa-ui.com/docs/guidelines/content-centering.md) and [Responsive layouts](https://kappa-ui.com/docs/guidelines/responsive-layouts.md).

## Use the API from the installed version

Open the relevant Markdown page and adapt its Vue example. Use the documented props, slots and events. Keep the example's labels, keyboard behavior and focus handling when replacing its sample data. Use Kappa's semantic tokens for custom surfaces and set `data-kappa-theme` on an ancestor for light or dark mode. [Colors](https://kappa-ui.com/docs/colors.md) · [Accessibility](https://kappa-ui.com/docs/accessibility.md)

The installed registry gives the public import path and named parts for each export. For example, the **Resource List** page documents `ResourceListLayout`. Its import is `@dicehub/kappa/blocks/resource-list-layout`. Run this lookup from the consuming app.

```sh
node --input-type=module -e 'import { getRegistryComponent } from "@dicehub/kappa/registry"; console.log(getRegistryComponent("ResourceListLayout"))'
```

If an example uses a prop or part that is missing in the app, check the installed package's types before using it. For another task, find the component or block in the [Markdown documentation index](https://kappa-ui.com/llms.txt).
