import test from "node:test";
import assert from "node:assert/strict";
import { connectWriteDemo } from "../write-demo-client.mjs";

test("write requires an idempotency key and retry does not duplicate a task", async () => {
  const client = await connectWriteDemo();
  try {
    const tools = await client.listTools();
    assert.deepEqual(tools.tools.map((tool) => tool.name).sort(), ["create_mock_task", "list_mock_tasks"]);
    const missing = await client.callTool({ name: "create_mock_task", arguments: { title: "First" } });
    assert.equal(missing.isError, true);
    const invalid = await client.callTool({
      name: "create_mock_task",
      arguments: { title: "First", idempotency_key: "invalid key" }
    });
    assert.equal(invalid.isError, true);
    const args = { title: "First", idempotency_key: "run-1:step-1" };
    const first = JSON.parse((await client.callTool({ name: "create_mock_task", arguments: args })).content[0].text);
    const retry = JSON.parse((await client.callTool({ name: "create_mock_task", arguments: args })).content[0].text);
    assert.equal(first.replayed, false);
    assert.equal(retry.replayed, true);
    assert.deepEqual(retry.task, first.task);
    const conflict = await client.callTool({
      name: "create_mock_task",
      arguments: { ...args, title: "Different" }
    });
    assert.equal(conflict.isError, true);
    assert.match(conflict.content[0].text, /different title/);
    const page = JSON.parse((await client.callTool({ name: "list_mock_tasks", arguments: { limit: 1 } })).content[0].text);
    assert.deepEqual(page, { items: [first.task], total: 1, nextOffset: null });
  } finally {
    await client.close();
  }
});

test("concurrent requests with the same key create one task", async () => {
  const client = await connectWriteDemo();
  try {
    const args = { title: "Concurrent", idempotency_key: "run-3:step-1" };
    const results = await Promise.all([
      client.callTool({ name: "create_mock_task", arguments: args }),
      client.callTool({ name: "create_mock_task", arguments: args })
    ]);
    const decoded = results.map((result) => JSON.parse(result.content[0].text));
    assert.deepEqual(decoded.map((result) => result.replayed).sort(), [false, true]);
    assert.deepEqual(decoded[0].task, decoded[1].task);
    const list = JSON.parse((await client.callTool({ name: "list_mock_tasks", arguments: {} })).content[0].text);
    assert.equal(list.total, 1);
  } finally {
    await client.close();
  }
});

test("task lists are bounded and provide the next offset", async () => {
  const client = await connectWriteDemo();
  try {
    for (let i = 1; i <= 2; i++) {
      const result = await client.callTool({
        name: "create_mock_task",
        arguments: { title: `Task ${i}`, idempotency_key: `run-2:step-${i}` }
      });
      assert.notEqual(result.isError, true);
    }
    const first = JSON.parse((await client.callTool({ name: "list_mock_tasks", arguments: { limit: 1 } })).content[0].text);
    const second = JSON.parse((await client.callTool({ name: "list_mock_tasks", arguments: { limit: 1, offset: first.nextOffset } })).content[0].text);
    assert.equal(first.items.length, 1);
    assert.equal(first.total, 2);
    assert.equal(first.nextOffset, 1);
    assert.equal(second.items[0].id, "TASK-2");
    assert.equal(second.nextOffset, null);
    const invalid = await client.callTool({ name: "list_mock_tasks", arguments: { limit: 11 } });
    assert.equal(invalid.isError, true);
  } finally {
    await client.close();
  }
});
