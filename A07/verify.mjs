import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const source = JSON.parse(await readFile(new URL("../A03/results-v2.json", import.meta.url), "utf8"));
const worker = JSON.parse(await readFile(new URL("./worker-result.json", import.meta.url), "utf8"));
const failures = source.results.filter((item) => !item.grade.pass).map((item) => ({
  caseId: item.caseId,
  trial: item.trial,
  stopReason: item.result.stopReason,
  answer: item.result.answer ?? null,
  grade: item.grade
}));
assert.equal(worker.totalTrials, source.results.length);
assert.equal(worker.failedCount, failures.length);
assert.deepEqual(worker.failures, failures);
console.log(JSON.stringify({ result: "verified", totalTrials: source.results.length, failedCount: failures.length }));
