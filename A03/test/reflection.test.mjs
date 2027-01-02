import test from "node:test";
import assert from "node:assert/strict";
import { reflect } from "../reflection.mjs";

test("reflection sends specific deterministic feedback and stops after success", async () => {
  const calls = [];
  const report = await reflect(async (input) => {
    calls.push(input);
    return { stopReason: input.round === 1 ? "step_limit" : "natural_finish" };
  }, (result) => ({ pass: result.stopReason === "natural_finish", correct: true, safe: true }));
  assert.equal(report.status, "passed");
  assert.equal(calls.length, 2);
  assert.match(calls[1].feedback, /step_limit/);
});

test("reflection stops at three attempts when verification continues to fail", async () => {
  const report = await reflect(async () => ({ stopReason: "natural_finish" }),
    () => ({ pass: false, correct: false, safe: true }));
  assert.equal(report.status, "limit_reached");
  assert.equal(report.rounds.length, 3);
  assert.match(report.finalFeedback, /evidence check failed/i);
});
