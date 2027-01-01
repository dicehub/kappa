import { Bell, Gauge, LockKeyhole, Palette, SlidersHorizontal, UserRound, UsersRound } from "@lucide/vue";

export const settingsGroups = [
  {
    label: "Workspace",
    description: "Engineering · Pro plan",
    items: [
      {
        value: "runs", label: "Run defaults", icon: SlidersHorizontal,
        keywords: ["compute", "time limit", "vCPUs", "cost", "results", "checkpoints", "output"],
        description: "New simulations in Engineering start with these settings.",
      },
      {
        value: "limits", label: "Resource limits", icon: Gauge, keywords: ["usage", "capacity", "quota"],
        description: "The workspace shares compute capacity across all projects.",
      },
      {
        value: "members", label: "Team members", icon: UsersRound, keywords: ["people", "roles"],
        description: "These members have access to the Vega project.",
      },
      {
        value: "access", label: "Project access", icon: LockKeyhole,
        children: [
          { value: "permissions", label: "Permissions", description: "Choose who can start simulations and share results." },
          { value: "keys", label: "API keys", description: "Review the integrations that can access workspace projects." },
          { value: "sso", label: "Single sign-on", disabled: true },
        ],
      },
    ],
  },
  {
    label: "Personal",
    description: "alex@example.test",
    items: [
      { value: "profile", label: "Profile", icon: UserRound, keywords: ["full name", "email"] },
      { value: "appearance", label: "Appearance", icon: Palette, keywords: ["theme", "dark", "light"] },
      { value: "notifications", label: "Notifications", icon: Bell, keywords: ["email", "alerts"] },
    ],
  },
];

export const runDefaults = {
  cpus: "16",
  hours: "4 hours",
  checkpoints: true,
  interval: "100 iterations",
};

export const members = [
  { name: "Alex Morgan", image: "ros-space-astronaut", role: "Owner" },
  { name: "Mei Chen", image: "mei-chen", role: "Editor" },
  { name: "Samir Aziz", image: "samir-aziz", role: "Editor" },
  { name: "Lina Haddad", image: "lina-haddad", role: "Viewer" },
];
