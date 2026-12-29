import { createRequire } from "node:module";

const require = createRequire(new URL("../T02/package.json", import.meta.url));
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");

const tasks = [];
const requests = new Map();
const server = new McpServer({ name: "fixture-task-demo", version: "1.0.0" });

server.registerTool(
  "create_mock_task",
  {
    description: "Create a synthetic in-memory development task. Requires an idempotency key; never writes files or contacts external services.",
    inputSchema: {
      title: z.string().trim().min(1).max(80),
      idempotency_key: z.string().min(1).max(80).regex(/^[A-Za-z0-9._:-]+$/)
    }
  },
  async ({ title, idempotency_key }) => {
    const previous = requests.get(idempotency_key);
    if (previous) {
      if (previous.title !== title) {
        return { isError: true, content: [{ type: "text", text: "Idempotency key already used with a different title. Use a new key for a new task." }] };
      }
      return { content: [{ type: "text", text: JSON.stringify({ task: previous, replayed: true }) }] };
    }

    const task = { id: `TASK-${tasks.length + 1}`, title };
    tasks.push(task);
    requests.set(idempotency_key, task);
    return { content: [{ type: "text", text: JSON.stringify({ task, replayed: false }) }] };
  }
);

server.registerTool(
  "list_mock_tasks",
  {
    description: "List synthetic in-memory development tasks with a bounded page size.",
    inputSchema: {
      offset: z.number().int().min(0).optional(),
      limit: z.number().int().min(1).max(10).optional()
    },
    annotations: { readOnlyHint: true }
  },
  async ({ offset = 0, limit = 5 }) => {
    const items = tasks.slice(offset, offset + limit);
    const nextOffset = offset + items.length < tasks.length ? offset + items.length : null;
    return { content: [{ type: "text", text: JSON.stringify({ items, total: tasks.length, nextOffset }) }] };
  }
);

await server.connect(new StdioServerTransport());
