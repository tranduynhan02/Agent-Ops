const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const script = path.join(__dirname, "..", ".github", "skills", "test-case-design", "scripts", "validate.js");
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });

test("reports the specific missing expected field", () => {
  const result = run(path.join(__dirname, "draft-invalid.json"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /case 1: expected must be a non-empty string/);
});

test("reports absent or unreadable input", () => {
  assert.equal(run().status, 2);
  const missing = run(path.join(__dirname, "missing.json"));
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Cannot parse draft: ENOENT/);
});
