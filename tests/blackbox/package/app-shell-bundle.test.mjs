import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build, normalizePath } from "vite";

// Bundle each public entry separately so they cannot share a chunk.
async function includesCombobox(entry) {
  const [{ output }] = await build({
    configFile: false, publicDir: false, logLevel: "error",
    build: {
      write: false,
      lib: { entry: fileURLToPath(import.meta.resolve(entry)), formats: ["es"] },
      rollupOptions: { external: ["vue"] },
    },
  });
  return output.some(file => file.type === "chunk" &&
    Object.keys(file.modules).some(id => normalizePath(id).includes("/@zag-js/combobox/")));
}

test("AppShell excludes the combobox used by CommandPalette", async () => {
  assert.equal(await includesCombobox("@dicehub/kappa/components/command-palette"), true, "Missing combobox in CommandPalette");
  assert.equal(await includesCombobox("@dicehub/kappa/blocks/app-shell"), false, "AppShell pulled in the combobox");
});
