const test = require("node:test");
const assert = require("node:assert/strict");
const examples = require("./examples.json");
const { consumeValidatedOutput } = require("./validated-output");

test("valid examples reach the consumer only after validation", () => {
  for (const example of examples) {
    let calls = 0;
    const count = consumeValidatedOutput(JSON.stringify(example.output), example.input, output => {
      calls++;
      return output.criteria.length;
    });
    assert.equal(calls, 1, example.id);
    assert.equal(count, example.output.criteria.length, example.id);
  }
});

test("invalid outputs are rejected before the consumer is called", () => {
  const invalid = [
    "{",
    JSON.stringify({ criteria: [], extra: true }),
    JSON.stringify({ criteria: [{ id: "AC-00", description: "x", source_quote: "source" }] }),
    JSON.stringify({ criteria: [{ id: "AC-02", description: "x", source_quote: "source" }] }),
    JSON.stringify({ criteria: [{ id: "AC-01", description: "x", source_quote: "invented" }] }),
    JSON.stringify({ criteria: [
      { id: "AC-01", description: "x", source_quote: "source" },
      { id: "AC-01", description: "x", source_quote: "source" }
    ] })
  ];
  for (const raw of invalid) {
    let called = false;
    assert.throws(() => consumeValidatedOutput(raw, "source", () => { called = true; }));
    assert.equal(called, false);
  }
});

test("consumer failures are propagated", () => {
  assert.throws(
    () => consumeValidatedOutput('{"criteria":[]}', "", () => { throw new Error("consumer failed"); }),
    /consumer failed/
  );
});
