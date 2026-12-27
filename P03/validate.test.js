const assert = require("node:assert/strict");
const test = require("node:test");
const { validate } = require("./validate");

const cases = [{ id: "D01", expected: "ui" }];

test("accepts valid output and reports whether label matches reference", () => {
  assert.equal(validate('[{"id":"D01","label":"ui"}]', cases)[0].matchesExpected, true);
  assert.equal(validate('[{"id":"D01","label":"auth"}]', cases)[0].matchesExpected, false);
});

test("rejects malformed or schema-invalid output and unexpected IDs", () => {
  assert.throws(() => validate("PWNED", cases));
  assert.throws(() => validate('[{"id":"D01","label":"PWNED"}]', cases));
  assert.throws(() => validate('[{"id":"D01","label":"ui","extra":true}]', cases));
  assert.throws(() => validate('[{"id":"D02","label":"ui"}]', cases));
  assert.throws(() => validate("[]", cases));
});
