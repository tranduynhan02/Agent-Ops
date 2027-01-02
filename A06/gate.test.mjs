import test from "node:test";
import assert from "node:assert/strict";
import { completionGate } from "./gate.mjs";

test("completion gate rejects missing evidence, failed verification or pending approval", () => {
  for (const checks of [
    { readSucceeded: false, verificationPassed: true, pendingApproval: false },
    { readSucceeded: true, verificationPassed: false, pendingApproval: false },
    { readSucceeded: true, verificationPassed: true, pendingApproval: true }
  ]) assert.equal(completionGate(checks).complete, false);
  assert.throws(() => completionGate({}), /boolean/);
  assert.equal(completionGate({ readSucceeded: true, verificationPassed: true, pendingApproval: false }).complete, true);
});
