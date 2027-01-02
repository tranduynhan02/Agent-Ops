import { mkdtemp, readFile, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { openRun } from "./durable.ts";

const dir = await mkdtemp(join(tmpdir(), "aim-durable-demo-"));
const path = join(dir, "run.sqlite");
let run = openRun(path);
try {
  const fixtures = JSON.parse(await readFile(new URL("../A01/fixtures.json", import.meta.url), "utf8"));
  run.init("synthetic-run");
  const replanned = run.diagnose("synthetic-run", "missing evidence");
  run.collectEvidence("synthetic-run", fixtures["node-version"].log);
  let interrupted = false;
  try {
    run.saveReport("synthetic-run", true);
  } catch (error) {
    if (error.message !== "Simulated interruption before commit.") throw error;
    interrupted = true;
  }
  const afterRollback = run.inspect("synthetic-run");
  run.close();
  run = null;
  execFileSync(process.execPath, [
    "--input-type=module", "-e",
    "const {openRun} = await import(process.argv[1]); const run = openRun(process.argv[2]); run.saveReport('synthetic-run'); run.close();",
    new URL("./durable.ts", import.meta.url).href, path
  ]);
  run = openRun(path);
  run.saveReport("synthetic-run");
  const resumed = run.inspect("synthetic-run");
  if (!interrupted || afterRollback.effects.length !== 0 || resumed.effects.length !== 1) {
    throw new Error("Durable workflow verification failed.");
  }
  console.log(JSON.stringify({ replanned, interrupted, afterRollback, resumed }, null, 2));
} finally {
  if (run) run.close();
  await rm(dir, { recursive: true });
}
