const test = require("node:test");
const assert = require("node:assert/strict");
const { callAndConsume } = require("./pipeline");

test("logs, sends and validates before the consumer uses the output", async () => {
  const events = [];
  const result = await callAndConsume({ REQUIREMENT_TEXT: "AC: source" }, {
    log: () => { events.push("log"); },
    send: () => {
      events.push("send");
      return '{"criteria":[{"id":"AC-01","description":"source","source_quote":"source"}]}';
    },
    consume: output => { events.push("consume"); return output.criteria.length; }
  });
  assert.equal(result, 1);
  assert.deepEqual(events, ["log", "send", "consume"]);
});

test("does not call the consumer for an invalid response", async () => {
  let consumed = false;
  await assert.rejects(callAndConsume({ REQUIREMENT_TEXT: "source" }, {
    log: () => {},
    send: () => '{"criteria":[{"id":"AC-00","description":"x","source_quote":"source"}]}',
    consume: () => { consumed = true; }
  }), /outside the valid range/);
  assert.equal(consumed, false);
});
