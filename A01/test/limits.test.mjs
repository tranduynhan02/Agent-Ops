import test from "node:test";
import assert from "node:assert/strict";
import { createLimits } from "../limits.mjs";

test("enforces agreed configuration bounds", () => {
  assert.throws(() => createLimits({ maxSteps: 16 }));
  assert.throws(() => createLimits({ maxTokens: 8001 }));
  assert.throws(() => createLimits({ maxMs: 60001 }));
});

test("counts reported input and output tokens and fails closed if unavailable", () => {
  const limits = createLimits({ maxTokens: 10 });
  assert.equal(limits.observeUsage(3, 2), null);
  assert.equal(limits.observeUsage(4, 1), "token_limit");
  assert.equal(createLimits().observeUsage(undefined, 1), "usage_unavailable");
});

test("detects three consecutive identical calls and resets on a different call", () => {
  const limits = createLimits();
  assert.equal(limits.beforeTool("read", { id: 1 }), null);
  assert.equal(limits.beforeTool("read", { id: 1 }), null);
  assert.equal(limits.beforeTool("read", { id: 2 }), null);
  assert.equal(limits.beforeTool("read", { id: 2 }), null);
  assert.equal(limits.beforeTool("read", { id: 2 }), "no_progress");
});
