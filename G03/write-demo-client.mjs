import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(new URL("../T02/package.json", import.meta.url));
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");

export async function connectWriteDemo() {
  const client = new Client({ name: "fixture-task-demo-client", version: "1.0.0" });
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("./write-demo-server.mjs", import.meta.url))]
  }));
  return client;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const client = await connectWriteDemo();
  try {
    const args = { title: "Verify synthetic requirement", idempotency_key: "demo-run-1:step-1" };
    const first = await client.callTool({ name: "create_mock_task", arguments: args });
    const retry = await client.callTool({ name: "create_mock_task", arguments: args });
    const conflict = await client.callTool({
      name: "create_mock_task",
      arguments: { ...args, title: "A different task" }
    });
    const list = await client.callTool({ name: "list_mock_tasks", arguments: { limit: 1 } });
    const decoded = {
      first: JSON.parse(first.content[0].text),
      retry: JSON.parse(retry.content[0].text),
      conflict: { isError: conflict.isError, message: conflict.content[0].text },
      list: JSON.parse(list.content[0].text)
    };
    if (decoded.first.replayed || !decoded.retry.replayed || !decoded.conflict.isError || decoded.list.total !== 1) {
      throw new Error("Unexpected idempotency demo result");
    }
    console.log(JSON.stringify(decoded, null, 2));
  } finally {
    await client.close();
  }
}
