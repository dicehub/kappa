import { mkdir, mkdtemp, rename } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { saveArtifacts } from "./artifacts.mjs";
import { installConsumer, prepare } from "./prepare.mjs";
import { reportFailure, run } from "./process.mjs";
import { checkDocumentation, prepareBrowser, runPlaywright, withPreview } from "./web.mjs";

const root = resolve(import.meta.dirname, "../..");
const archive = join(root, "test-results/browser-fixture.tar.gz");
const [mode, shard, install] = process.argv.slice(2);
if (!["prepare", "docs"].includes(mode) && !(mode === "shard" && /^[1-9]\d*\/[1-9]\d*$/.test(shard))) {
  throw new Error("Expected prepare, docs, or shard <index>/<total> [--install-chromium]");
}
const label = mode === "shard" ? `browser-${shard.split("/")[0]}` : `${mode}-browser`;
const scratch = await mkdtemp(join(tmpdir(), `${label}-`));
const full = join(scratch, "application/packages/kappa-docs-astro");
const started = Date.now();
console.log(`Browser fixture: ${scratch}`);

try {
  if (mode === "prepare") {
    const { tarball, failures } = await prepare(root, scratch, { buildLibrary: false });
    if (failures.length) throw new AggregateError(failures, "Packed consumer checks failed");
    await prepareBrowser(root, scratch, full);
    await mkdir(dirname(archive), { recursive: true });
    // Keep the tarball at the relative path recorded in the consumer's frozen lock.
    const temporaryArchive = `${archive}.${basename(scratch)}`;
    await run("tar", ["-czf", temporaryArchive, "--exclude=node_modules", "--exclude=.astro", "-C", scratch,
      basename(tarball), "application"], { log: join(scratch, "archive.log") });
    await rename(temporaryArchive, archive);
  } else {
    await run("tar", ["-xzf", archive, "-C", scratch]);
    await installConsumer(full, join(scratch, "install-full.log"));
    if (install === "--install-chromium") {
      await run("pnpm", ["exec", "playwright", "install", "--with-deps", "chromium"], { cwd: full });
    }
    await withPreview(scratch, full, url => mode === "docs"
      ? checkDocumentation(scratch, full, url)
      : runPlaywright(scratch, full, url, [`--shard=${shard}`]));
  }
} catch (error) {
  reportFailure(error);
  process.exitCode = 1;
} finally {
  await saveArtifacts(root, scratch, full, {
    started: new Date(started).toISOString(),
    secondsIncludingBuildAndInstall: (Date.now() - started) / 1000,
    exitCode: process.exitCode ?? 0,
  });
}
