import { h, type FunctionalComponent } from "vue";

// Original SVG drawn from the supplied Claude Projects screenshot.
export const PaneledWorkspaceProjectsIcon: FunctionalComponent = () =>
  h("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width: 20,
    height: 20,
    viewBox: "0 0 20 20",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.65,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
    focusable: "false",
  }, [
    h("path", { d: "M5.85 1.8h8.3" }),
    h("path", { d: "M3.8 5.2h12.4", "stroke-width": 1.4 }),
    h("path", {
      d: `M4.1 8.5 H15.9
          A1.3 1.3 0 0 1 17.19 9.98
          L16.19 17.18 A1.3 1.3 0 0 1 14.9 18.3
          H5.1 A1.3 1.3 0 0 1 3.81 17.18
          L2.81 9.98 A1.3 1.3 0 0 1 4.1 8.5 Z`,
    }),
  ]);
