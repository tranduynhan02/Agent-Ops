import { spawn, execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { openRun } from "./durable.ts";

if (process.platform !== "win32") throw new Error("This demo requires Windows PowerShell Stop-Process.");
const dir = await mkdtemp(join(tmpdir(), "aim-crash-demo-"));
const path = join(dir, "run.sqlite");
let run = openRun(path);
let child;
let stopped = false;
let exited;
async function stopChild(boundary, expected) {
  stopped = false;
  child = spawn(process.execPath, [fileURLToPath(new URL("./crash-child.mjs", import.meta.url)), path, boundary], {
    stdio: ["ignore", "pipe", "pipe"]
  });
  let errors = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => { errors += chunk; });
  exited = new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out waiting for the child transaction.")), 15000);
    let output = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (data) => {
      output += data;
      if (output.includes("\n")) {
        clearTimeout(timer);
        if (output.trim() === expected) resolve();
        else reject(new Error(`Unexpected child output: ${output}`));
      }
    });
    child.once("exit", () => {
      clearTimeout(timer);
      reject(new Error(`Child exited before transaction was ready: ${errors}`));
    });
    child.once("error", reject);
  });
  execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `Stop-Process -Id ${child.pid}`]);
  const exit = await exited;
  stopped = true;
  return exit;
}
try {
  const fixtures = JSON.parse(await readFile(new URL("../A01/fixtures.json", import.meta.url), "utf8"));
  for (const id of ["crash-run", "after-run"]) {
    run.init(id);
    run.diagnose(id, fixtures["node-version"].log);
  }
  run.close();
  run = null;
  const beforeExit = await stopChild("before", "transaction-open");
  run = openRun(path);
  const afterKill = run.inspect("crash-run");
  run.saveReport("crash-run");
  run.saveReport("crash-run");
  const resumed = run.inspect("crash-run");
  if (afterKill.effects.length !== 0 || resumed.effects.length !== 1) throw new Error("Crash recovery verification failed.");
  run.close();
  run = null;
  const afterExit = await stopChild("after", "transaction-committed");
  run = openRun(path);
  const afterCommitKill = run.inspect("after-run");
  run.saveReport("after-run");
  const afterRetry = run.inspect("after-run");
  if (afterCommitKill.effects.length !== 1 || afterRetry.effects.length !== 1 ||
      afterRetry.plan.steps.find((step) => step.id === "write_report")?.status !== "done") {
    throw new Error("Post-commit retry verification failed.");
  }
  console.log(JSON.stringify({ beforeExit, afterKill, resumed, afterExit, afterCommitKill, afterRetry }, null, 2));
} finally {
  if (child && Number.isInteger(child.pid) && !stopped && child.exitCode === null && child.signalCode === null) {
    execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `Stop-Process -Id ${child.pid}`]);
    await exited;
  }
  if (run) run.close();
  await rm(dir, { recursive: true });
}
