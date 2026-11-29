import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { prepare } from "./prepare.mjs";
import { prepareBrowser, withPreview, checkDocumentation, runPlaywright } from "./web.mjs";
import { reportFailure, run } from "./process.mjs";
import { logicSuite } from "./logic.mjs";
import { saveArtifacts } from "./artifacts.mjs";

const root = resolve(import.meta.dirname, "../..");
const scratch = await mkdtemp(join(tmpdir(), "kappa-blackbox-"));
const started = Date.now();
let consumers;
const failures = [];
console.log(`Black-box artifacts: ${scratch}`);
try {
  if (!process.argv.includes("--cli-only")) {
    consumers = await prepare(root, scratch);
    failures.push(...consumers.failures);
    console.log(`Packed consumers ready: ${consumers.full}`);
  }
  try {
    await run("node", ["--test", "tests/blackbox/cli/*.test.mjs"], { cwd: root, timeout: 600_000, log: join(scratch, "cli.log") });
    console.log("Real CLI checks: passed.");
  } catch (error) { failures.push(error); console.error(`Real CLI checks: FAILED; ${scratch}/cli.log`); }
  try {
    await logicSuite(root, scratch); console.log("Approved logic exceptions: passed.");
  }
  catch (error) { failures.push(error); }
  if (consumers && !process.argv.includes("--package-only")) {
    const { full } = consumers;
    const args = process.argv.slice(2).filter(value => value !== "--");
    try {
      await prepareBrowser(root, scratch, full);
      await withPreview(scratch, full, async url => {
        try { await checkDocumentation(scratch, full, url); } catch (error) { failures.push(error); }
        try { await runPlaywright(scratch, full, url, args); } catch (error) { failures.push(error); }
      });
    } catch (error) { failures.push(error); }
  }
  if (failures.length) throw new AggregateError(failures, `${failures.length} check groups failed; ${scratch}`);
} catch (error) {
  reportFailure(error);
  process.exitCode = 1;
} finally {
  await saveArtifacts(root, scratch, consumers?.full, {
    started: new Date(started).toISOString(),
    secondsIncludingBuildAndInstall: (Date.now() - started) / 1000,
    exitCode: process.exitCode ?? 0,
  });
}
