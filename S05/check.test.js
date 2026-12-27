const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const script = path.join(__dirname, "..", ".github", "skills", "json-syntax-check", "scripts", "check.js");
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });

test("accepts valid JSON and rejects invalid JSON without echoing content", () => {
  const valid = run(path.join(__dirname, "valid.json"));
  assert.equal(valid.status, 0);
  assert.match(valid.stdout, /Valid JSON syntax/);
  assert.doesNotMatch(valid.stdout, /synthetic/);
  const invalid = run(path.join(__dirname, "invalid.json"));
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Invalid JSON syntax/);
});

test("reports missing arguments and unreadable files", () => {
  assert.equal(run().status, 2);
  const missing = run(path.join(__dirname, "does-not-exist.json"));
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Cannot read file: ENOENT/);
});
