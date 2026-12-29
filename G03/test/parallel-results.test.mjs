import test from "node:test";
import assert from "node:assert/strict";
import { connectClient } from "../../T02/client.js";
import { makeToolResultMessage } from "../parallel-results.mjs";

test("parallel MCP calls return every matching tool result together in the next message", async () => {
  const client = await connectClient();
  try {
    const next = await makeToolResultMessage(client, [
      { id: "read-1", name: "search_issues", arguments: { query: "login", limit: 1 } },
      { id: "invalid-2", name: "search_issues", arguments: { query: "", limit: 1 } }
    ]);
    assert.equal(next.role, "user");
    assert.deepEqual(next.content.map((item) => item.tool_use_id), ["read-1", "invalid-2"]);
    assert.ok(next.content.every((item) => item.type === "tool_result"));
    assert.equal(next.content[0].is_error, false);
    assert.equal(JSON.parse(next.content[0].content[0].text).matches[0].id, 1);
    assert.equal(next.content[1].is_error, true);
    assert.match(next.content[1].content, /input schema/);
    await assert.rejects(() => makeToolResultMessage(client, [
      { id: "same" }, { id: "same" }
    ]), /unique/);
  } finally {
    await client.close();
  }
});

test("a rejected transport call still produces its matching error result", async () => {
  const client = {
    callTool: async ({ name }) => {
      if (name === "broken") throw new Error("transport unavailable");
      return { content: [{ type: "text", text: "ok" }] };
    }
  };
  const next = await makeToolResultMessage(client, [
    { id: "one", name: "broken", arguments: {} },
    { id: "two", name: "ok", arguments: {} }
  ]);
  assert.deepEqual(next.content.map((item) => item.tool_use_id), ["one", "two"]);
  assert.equal(next.content[0].is_error, true);
  assert.match(next.content[0].content, /connection/);
  assert.equal(next.content[1].is_error, false);
});
