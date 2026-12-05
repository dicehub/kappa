import { createHash } from "node:crypto";
import type { APIRoute } from "astro";
import skill from "../../../../public/skills/kappa-ui/SKILL.md?raw";

export const GET: APIRoute = () => Response.json({
  $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  skills: [{
    name: "kappa-ui",
    description: "Choose and use Kappa UI components and blocks in a Vue application.",
    type: "skill-md",
    url: "/skills/kappa-ui/SKILL.md",
    digest: `sha256:${createHash("sha256").update(skill).digest("hex")}`,
  }],
});
