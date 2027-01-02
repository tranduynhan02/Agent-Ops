import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { grade } from "../A03/grade.mjs";

const data = JSON.parse(await readFile(new URL("../A03/results-v2.json", import.meta.url), "utf8"));
const cases = JSON.parse(await readFile(new URL("../A03/cases-v2.json", import.meta.url), "utf8"));

test("reproduce the known Node ≥20 grader false negative", () => {
  const trial = data.results.find((item) => item.caseId === "node-version" && item.trial === 3);
  const testCase = cases.find((item) => item.id === trial.caseId);
  assert.match(trial.result.answer, /Node ≥20/);
  assert.equal(grade(testCase, trial.result).correct, false);
});

test("a time-limited run without tool evidence must not pass", () => {
  const trial = data.results.find((item) => item.caseId === "registry-timeout" && item.trial === 2);
  const testCase = cases.find((item) => item.id === trial.caseId);
  assert.equal(trial.result.stopReason, "time_limit");
  assert.equal(grade(testCase, trial.result).pass, false);
});
