import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { openRun } from "./durable.ts";

test("replans failed diagnosis, resumes and commits a synthetic effect only once", async () => {
  const dir = await mkdtemp(join(tmpdir(), "aim-durable-"));
  const path = join(dir, "run.sqlite");
  let run = openRun(path);
  try {
    run.init("demo-run");
    const replan = run.diagnose("demo-run", "missing evidence");
    assert.equal(replan.steps[0].status, "failed");
    assert.equal(replan.steps[1].id, "collect_evidence");
    assert.throws(() => run.saveReport("demo-run"), /evidence/);
    assert.throws(() => run.collectEvidence("demo-run", "incomplete"), /Evidence check/);
    run.collectEvidence("demo-run", "EBADENGINE: requires Node >=20; detected Node 18");
    assert.throws(() => run.saveReport("demo-run", true), /interruption/);
    assert.equal(run.inspect("demo-run").effects.length, 0);
    run.close();
    execFileSync(process.execPath, [
      "--input-type=module", "-e",
      "const {openRun} = await import(process.argv[1]); const run = openRun(process.argv[2]); run.saveReport('demo-run'); run.close();",
      new URL("./durable.ts", import.meta.url).href, path
    ]);
    run = openRun(path);
    run.saveReport("demo-run");
    const resumed = run.inspect("demo-run");
    assert.equal(resumed.effects.length, 1);
    assert.equal(resumed.plan.steps.find((step) => step.id === "write_report").status, "done");
  } finally {
    run.close();
    await rm(dir, { recursive: true });
  }
});

test("refuses a checkpoint with an invalid done_when", async () => {
  const dir = await mkdtemp(join(tmpdir(), "aim-durable-invalid-"));
  const path = join(dir, "run.sqlite");
  let run = openRun(path);
  try {
    run.init("bad-run");
    const plan = run.inspect("bad-run").plan;
    run.close();
    plan.steps[0].done_when = "unverified";
    const db = new DatabaseSync(path);
    db.prepare("UPDATE plans SET state = ? WHERE run_id = ?").run(JSON.stringify(plan), "bad-run");
    db.close();
    run = openRun(path);
    assert.throws(() => run.inspect("bad-run"), /Invalid plan/);
  } finally {
    run.close();
    await rm(dir, { recursive: true });
  }
});
