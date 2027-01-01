export type NavLink = {
  description: string;
  href: string;
  label: string;
  section?: string;
};

export type NavGroup = {
  label: string;
  links: NavLink[];
};

export type DocsSearchKind = "block" | "chart" | "component" | "guide";

export type DocsSearchItem = NavLink & {
  kind: DocsSearchKind;
  section: string;
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const topLevel = (label: string, description: string): NavLink => ({
  label,
  href: label === "Home" ? "/docs" : `/docs/${slugify(label)}`,
  description,
});

const hrefOverrides: Record<string, string> = {
  "Blocks:Application Shell": "/docs/blocks/appshell",
  "Charts:Custom Chart": "/docs/charts/custom",
  "Components:Input Area": "/docs/components/input-area",
  "Components:Input Group": "/docs/components/input-group",
  "Components:Menu Bar": "/docs/components/menu-bar",
  "Foundations:Colors": "/docs/colors",
  "Foundations:Accessibility": "/docs/accessibility",
};

const grouped = (section: string, baseHref: string, entries: [label: string, description: string][]): NavGroup => ({
  label: section,
  links: entries.map(([label, description]) => ({
    label,
    href:
      hrefOverrides[`${section}:${label}`] ??
      (label === section ? baseHref : `${baseHref}/${slugify(label)}`),
    description,
    section,
  })),
});

export const primaryNav: NavLink[] = [
  topLevel("Home", "Kappa documentation home."),
  topLevel("Components", "Browse Kappa component documentation."),
  topLevel("Blocks", "Browse reusable Kappa application layouts."),
  topLevel("Charts", "Choose a chart engine for the kind and volume of data."),
  topLevel("Installation", "Install Kappa in a Vue application."),
  topLevel("Contributing", "Contribute to Kappa development and documentation."),
  topLevel("Registry", "Use Kappa component metadata."),
  topLevel("Changelog", "Review Kappa releases and changes."),
];

export const guidelineGroups: NavGroup[] = [
  grouped("Layout", "/docs/guidelines", [
    ["Content centering", "Keep the main content centered on the screen as the sidebar changes width."],
    ["Page width", "Choose a maximum width for reading pages and full-width workspaces."],
    ["Spacing", "Align page gutters and group related controls with consistent gaps."],
    ["Responsive layouts", "Switch from a sidebar to a drawer before the content runs out of space."],
  ]),
  grouped("Foundations", "/docs/guidelines", [
    ["Typography", "Choose headings, labels, and body text that stay legible in dense interfaces."],
    ["Colors", "Use Kappa semantic tokens and themes."],
    ["Accessibility", "Build accessible interfaces with Kappa."],
  ]),
];

export const guidelineLinks = guidelineGroups.flatMap((group) => group.links);
export const isGuideline = (pathname: string) =>
  guidelineLinks.some((link) => link.href === pathname.replace(/\/+$/, ""));

export const componentNav = grouped("Components", "/docs/components", [
  ["Accordion", "Let users open sections of related content independently."],
  ["Activity Feed", "Show who did what and when in a project or workspace."],
  ["Aspect Ratio", "Reserve a fixed width-to-height ratio for media."],
  ["Attachment", "Show a file preview, upload progress, and file actions in one row."],
  ["Autocomplete", "Suggest completions while allowing users to enter their own text."],
  ["Avatar", "Represent a person or group with an image, initials, or a status marker."],
  ["Badge", "Label a status or category beside a name or value."],
  ["Banner", "Keep a message and its optional action visible within a page."],
  ["Breadcrumbs", "Link to parent pages in a resource hierarchy."],
  ["Button", "Trigger an action with a text or icon button."],
  ["Button Group", "Join related buttons such as a primary action and its menu."],
  ["Card", "Group related content and actions on one surface."],
  ["Checkbox", "Select any number of independent options."],
  ["Client Only", "Render browser-dependent content with a fallback during server rendering."],
  ["Clipboard Text", "Display a value with a copy action and confirmation."],
  ["Code Block", "Display source code with syntax highlighting and a copy action."],
  ["Collapsible", "Let users show or hide a single region of content."],
  ["Collapsible Section", "Group settings under a disclosure header with its own actions."],
  ["Color Picker", "Choose or edit a color using inputs, swatches, or sliders."],
  ["Combobox", "Filter a known list by typing and select one or more matches."],
  ["Command Palette", "Search application commands and destinations from the keyboard."],
  ["Content Loader", "Switch a content region between loading, empty, error, and ready states."],
  ["Context Menu", "Open actions for the current item with a right-click or the keyboard."],
  ["Data Grid", "Show records with sortable, resizable columns or virtual scrolling."],
  ["Date Picker", "Enter a date or select dates and ranges from a calendar."],
  ["Dialog", "Ask for a decision or complete a focused task in a modal."],
  ["Dialog Layout", "Keep dialog actions and the header visible around a scrolling body."],
  ["dicehub logo", "Use the official dicehub glyph or wordmark."],
  ["Diff Viewer", "Review text additions and deletions in a unified patch."],
  ["Direction Provider", "Apply the reading direction of a locale to controls."],
  ["Download Trigger", "Download a file from text, a blob, or data supplied on demand."],
  ["Drag Selection", "Select several items by dragging a rectangle or using the keyboard."],
  ["Drawer", "Open a detail view or form from a viewport edge."],
  ["Dropdown", "Open a menu of actions or links from a button."],
  ["Editable", "Edit a short value in place."],
  ["Empty", "Explain why a list has no results and give the user a next action."],
  ["Expandable Text", "Limit a long passage to a few lines and let readers expand it."],
  ["Field", "Associate an input with its label, help text, and validation message."],
  ["Fieldset", "Group related form fields under a shared legend."],
  ["File Upload", "Choose, drop, and validate files before uploading."],
  ["Filter Bar", "Combine search, sort, and view controls above a list."],
  ["Floating Panel", "Keep a movable, resizable tool window over the workspace."],
  ["Flow", "Draw connected steps and parallel branches in a process."],
  ["Format", "Format numbers, dates, and times for a locale."],
  ["Grid", "Arrange content in a responsive CSS grid."],
  ["Highlight", "Mark matching search terms within text."],
  ["Hover Card", "Preview related content when a user hovers over or focuses a link."],
  ["Image Cropper", "Select and export part of a local image."],
  ["Inline Copy Text", "Copy a short value directly from prose or a table cell."],
  ["Input", "Enter a single line of text."],
  ["Input Area", "Enter multiple lines of text with optional automatic resizing."],
  ["Input Group", "Place a unit, prefix, or action beside an input."],
  ["Input OTP", "Enter a one-time verification code in separate cells."],
  ["Item", "Compose a list row with media, a label, and actions."],
  ["Kbd", "Display a key or keyboard shortcut."],
  ["Label", "Give a native form control an accessible name."],
  ["Layer Card", "Show a primary card with a supporting layer behind it."],
  ["Link", "Navigate to another page, resource, or external destination."],
  ["Loader", "Indicate that work is in progress when its duration is unknown."],
  ["Matrix Loader", "Indicate ongoing work with an animated dot matrix."],
  ["Menu Bar", "Arrange application command menus in a horizontal bar."],
  ["Meter", "Show a measurement relative to its range, such as storage usage."],
  ["Native Select", "Choose from a short list using the platform’s built-in menu."],
  ["Navigation Menu", "Navigate a site through links and expandable panels."],
  ["Number Input", "Enter, increment, or scrub a numeric value."],
  ["Pagination", "Move between pages of results."],
  ["Popover", "Show an interactive control or form beside its trigger."],
  ["Presence", "Keep content mounted while its exit animation finishes."],
  ["Progress", "Show task completion along a linear track."],
  ["Progress Circle", "Show task completion with a compact circular indicator."],
  ["Property List", "Show resource details as label-and-value pairs."],
  ["QR Code", "Encode a URL or text as a scannable QR code."],
  ["Radio", "Choose one option from a visible set."],
  ["Rating", "Collect a numeric rating."],
  ["Resizable", "Let users resize panels by dragging a divider or using the keyboard."],
  ["Scroll Area", "Keep overflowing content within a scrollable region."],
  ["Select", "Pick one or more values from a known set of options."],
  ["Selection List", "Select items from a list that stays visible on the page."],
  ["Sensitive Input", "Mask a secret and let the user reveal or copy it."],
  ["Separator", "Mark a horizontal or vertical boundary between groups."],
  ["Settings Dialog", "Edit settings in a modal with grouped navigation and search."],
  ["Sidebar", "Build application navigation with desktop and mobile layouts."],
  ["Skeleton Line", "Reserve space for a line of content while it loads."],
  ["Slider", "Choose a numeric value or interval by moving a handle."],
  ["Steps", "Show progress through the stages of a form or workflow."],
  ["Switch", "Change an on/off setting that takes effect immediately."],
  ["Table", "Display records as rows with column headers, captions, and optional selection."],
  ["Table of Contents", "Link to sections of the current page and track the active heading."],
  ["Tabs", "Switch between related views within one page."],
  ["Tag Input", "Enter, edit, and remove a set of tags."],
  ["Text", "Render interface text with the appropriate typography and semantic element."],
  ["Timer", "Show elapsed time or a countdown."],
  ["Toast", "Briefly report the result of an action or background task."],
  ["Toggle", "Switch a button between pressed and unpressed states."],
  ["Toggle Group", "Choose one or more related display modes or settings with buttons."],
  ["Toolbar", "Group related controls with keyboard navigation."],
  ["Tooltip", "Give a control a short hint on hover or keyboard focus."],
  ["Tree View", "Browse a hierarchy such as a folder tree, with optional virtualization."],
]);

export const navGroups: NavGroup[] = [
  componentNav,
  grouped("Charts", "/docs/charts", [
    ["Timeseries", "Plot numeric signals over time."],
    ["Maps", "Show locations, markers, and geographic data on an interactive map."],
  ]),
  grouped("Blocks", "/docs/blocks", [
    ["Application Shell", "Build a workspace with persistent navigation and responsive panels."],
    ["Login", "Build a sign-in screen and connect it to the app’s authentication."],
    ["Signup", "Build an account registration form with password and consent controls."],
    ["Settings", "Organize account or workspace settings into editable sections."],
    ["Resource List", "Lay out a projects or simulation runs page with a title, actions, and filters."],
    ["File Browser", "Browse and select files and folders."],
    ["Delete Resource", "Confirm a deletion and show progress or an error."],
    ["Resource Picker", "Search for resources and confirm a selection in a dialog."],
    ["Message Composer", "Compose a message or comment with attachments."],
    ["Workspace Switcher", "Select the active workspace and access account actions."],
  ]),
];

const implementedPages = new Set([
  "/docs/blocks/delete-resource",
  "/docs/blocks/file-browser",
  "/docs/blocks/message-composer",
  "/docs/blocks/resource-picker",
  "/docs/components/content-loader",
  "/docs/components/filter-bar",
  "/docs/components/property-list",
  "/docs/blocks",
  "/docs/blocks/login",
  "/docs/blocks/resource-list",
  "/docs/blocks/signup",
  "/docs/blocks/settings",
  "/docs/blocks/appshell",
  "/docs/blocks/workspace-switcher",
  "/docs/components/accordion",
  "/docs/components/activity-feed",
  "/docs/components/aspect-ratio",
  "/docs/components/attachment",
  "/docs/components/autocomplete",
  "/docs/components/avatar",
  "/docs/components/badge",
  "/docs/components/banner",
  "/docs/components/breadcrumbs",
  "/docs/components/button",
  "/docs/components/button-group",
  "/docs/components/card",
  "/docs/components/checkbox",
  "/docs/components/client-only",
  "/docs/components/clipboard-text",
  "/docs/components/code-block",
  "/docs/components/collapsible",
  "/docs/components/collapsible-section",
  "/docs/components/color-picker",
  "/docs/components/combobox",
  "/docs/components/command-palette",
  "/docs/components/context-menu",
  "/docs/components/data-grid",
  "/docs/components/date-picker",
  "/docs/components/dialog",
  "/docs/components/dialog-layout",
  "/docs/components/diff-viewer",
  "/docs/components/direction-provider",
  "/docs/components/dicehub-logo",
  "/docs/components/download-trigger",
  "/docs/components/drag-selection",
  "/docs/components/drawer",
  "/docs/components/dropdown",
  "/docs/components/editable",
  "/docs/components/empty",
  "/docs/components/expandable-text",
  "/docs/components/field",
  "/docs/components/fieldset",
  "/docs/components/file-upload",
  "/docs/components/floating-panel",
  "/docs/components/flow",
  "/docs/components/format",
  "/docs/components/grid",
  "/docs/components/highlight",
  "/docs/components/hover-card",
  "/docs/components/image-cropper",
  "/docs/components/inline-copy-text",
  "/docs/components/input",
  "/docs/components/input-area",
  "/docs/components/input-group",
  "/docs/components/input-otp",
  "/docs/components/item",
  "/docs/components/kbd",
  "/docs/components/label",
  "/docs/components/layer-card",
  "/docs/components/link",
  "/docs/components/loader",
  "/docs/components/matrix-loader",
  "/docs/components/menu-bar",
  "/docs/components/meter",
  "/docs/components/native-select",
  "/docs/components/navigation-menu",
  "/docs/components/number-input",
  "/docs/components/pagination",
  "/docs/components/popover",
  "/docs/components/presence",
  "/docs/components/progress",
  "/docs/components/progress-circle",
  "/docs/components/qr-code",
  "/docs/components/radio",
  "/docs/components/rating",
  "/docs/components/resizable",
  "/docs/components/scroll-area",
  "/docs/components/select",
  "/docs/components/selection-list",
  "/docs/components/sensitive-input",
  "/docs/components/separator",
  "/docs/components/settings-dialog",
  "/docs/components/sidebar",
  "/docs/components/skeleton-line",
  "/docs/components/slider",
  "/docs/components/steps",
  "/docs/components/switch",
  "/docs/components/table",
  "/docs/components/table-of-contents",
  "/docs/components/tag-input",
  "/docs/components/tabs",
  "/docs/components/text",
  "/docs/components/timer",
  "/docs/components/toast",
  "/docs/components/toggle",
  "/docs/components/toggle-group",
  "/docs/components/toolbar",
  "/docs/components/tooltip",
  "/docs/components/tree-view",
  "/docs/charts",
  "/docs/charts/timeseries",
  "/docs/charts/maps",
  "/docs/changelog",
  "/docs/colors",
  "/docs/contributing",
  "/docs/accessibility",
  "/docs/registry",
]);

export const implementedComponentLinks = componentNav.links.filter((link) =>
  implementedPages.has(link.href),
);

export const placeholderPages: NavLink[] = [
  ...primaryNav.filter(
    (link) => !["/docs", "/docs/components", "/docs/installation"].includes(link.href),
  ),
  ...navGroups.flatMap((group) => group.links),
].filter((link) => !implementedPages.has(link.href));

const searchItems = [
  ...primaryNav.map((link): DocsSearchItem => {
    if (link.href === "/docs/blocks") return { ...link, kind: "block", section: "Blocks" };
    if (link.href === "/docs/charts") return { ...link, kind: "chart", section: "Charts" };
    return { ...link, kind: "guide", section: "Guides" };
  }),
  ...guidelineLinks.map((link): DocsSearchItem => ({ ...link, kind: "guide", section: "Guidelines" })),
  ...navGroups.flatMap((group) =>
    group.links.map(
      (link): DocsSearchItem => ({
        ...link,
        kind:
          group.label === "Components"
            ? "component"
            : group.label === "Charts"
              ? "chart"
              : "block",
        section: group.label,
      }),
    ),
  ),
];

export const docsSearchItems = [...new Map(searchItems.map((item) => [item.href, item])).values()];
