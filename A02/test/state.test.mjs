import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { advance, checkAnswer, loadState, newState, saveState } from "../state.mjs";

const result = {
  stopReason: "natural_finish",
  answer: "CI uses Node 18; upgrade to Node 20.",
  events: [
    { type: "tool_start", name: "read_ci_evidence", id: "example" },
    { type: "tool_complete", id: "example", success: true }
  ]
};

test("a fresh context resumes the next step without repeating diagnosis", async () => {
  const dir = await mkdtemp(join(tmpdir(), "aim-a02-test-"));
  const file = join(dir, "checkpoint.json");
  try {
    const state = newState();
    await saveState(file, state, true);
    assert.equal(await advance(state, async () => result), "diagnose");
    await saveState(file, state);
    const resumed = await loadState(file);
    assert.equal(await advance(resumed, async () => { throw new Error("diagnosis was repeated"); }), "verify");
    await saveState(file, resumed);
    assert.equal((await loadState(file)).steps[1].status, "done");
    assert.equal(await advance(resumed, async () => { throw new Error("diagnosis was repeated"); }), "already_done");
  } finally {
    await rm(dir, { recursive: true });
  }
});

test("failed or mismatched evidence cannot be marked complete", async () => {
  const state = newState();
  await assert.rejects(advance(state, async () => ({ ...result, stopReason: "step_limit" })), /did not finish/);
  assert.equal(state.steps[0].status, "pending");
  assert.equal(checkAnswer({ ...result, answer: "No error found" }), false);
  state.steps[1].status = "done";
  await assert.rejects(advance(state, async () => result), /before diagnosis/);
});
