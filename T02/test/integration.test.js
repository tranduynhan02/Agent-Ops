import test from "node:test";
import assert from "node:assert/strict";
import { connectClient } from "../client.js";

test("MCP stdio client discovers primitives and searches synthetic issues", async () => {
  const client = await connectClient();
  try {
    assert.deepEqual((await client.listTools()).tools.map((tool) => tool.name), ["search_issues"]);
    assert.equal((await client.listResources()).resources[0].uri, "fixture://issues/info");
    assert.equal((await client.listPrompts()).prompts[0].name, "summarize-issues");
    const result = await client.callTool({ name: "search_issues", arguments: { query: "login", limit: 1 } });
    assert.notEqual(result.isError, true);
    assert.deepEqual(JSON.parse(result.content[0].text), {
      matches: [{ id: 1, title: "Login button fails on mobile", state: "open" }],
      total: 2
    });
    const invalid = await client.callTool({ name: "search_issues", arguments: { query: "", limit: 5 } });
    assert.equal(invalid.isError, true);
    assert.match(invalid.content[0].text, /query|small|characters/i);
  } finally {
    await client.close();
  }
});
