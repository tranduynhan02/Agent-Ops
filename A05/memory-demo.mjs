import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { CopilotClient, defineTool } from "../A01/node_modules/@microsoft/copilot-sdk/dist/index.js";
import { memoryStore } from "./memory.mjs";

const dir = await mkdtemp(join(tmpdir(), "aim-memory-"));
const path = join(dir, "memory.json");
await writeFile(path, "[]");
const store = memoryStore(path, "tenant-a");
const events = [];
const memory = defineTool("update_fixture_memory", {
  description: "Save a synthetic CI runtime value for the host-selected tenant.",
  parameters: {
    type: "object",
    properties: { value: { type: "string", enum: ["node18", "node20"] } },
    required: ["value"],
    additionalProperties: false
  },
  skipPermission: true,
  handler: async ({ value }) => {
    const record = await store.update(value, "synthetic-ci", "2027-01-02");
    events.push({ type: "memory_updated", value: record.value });
    return record;
  }
});
const client = new CopilotClient({ mode: "coding-agent" });
let session;
try {
  await client.start();
  const accounts = await client.rpc.account.list();
  if (accounts.length !== 1) throw new Error("Expected one configured Copilot account.");
  session = await client.createSession({
    model: "gpt-6.1-terra",
    workingDirectory: dir,
    enableConfigDiscovery: false,
    instructions: { skipCustomInstructions: true },
    skills: { enabled: false },
    extensions: { enabled: false },
    tools: { definitions: [memory], availableTools: ["update_fixture_memory"] },
    permissions: { onRequest: async () => ({ kind: "denied-by-rules" }) },
    execution: { maxToolTurns: 3 },
    hooks: { enableRepositoryHooks: false }
  });
  await session.rpc.account.setActive({ accountId: accounts[0].accountId });
  session.on((event) => {
    if (event.type === "assistant.usage") events.push({ type: "usage", inputTokens: event.data.inputTokens, outputTokens: event.data.outputTokens });
    if (event.type === "tool.execution_start") events.push({ type: "tool_start", name: event.data.toolName });
    if (event.type === "tool.execution_complete") events.push({ type: "tool_complete", success: event.data.success });
  });
  let abortPromise;
  const timer = setTimeout(() => { abortPromise = session.abort(); }, 60000);
  let response;
  try {
    response = await session.sendAndWait({ prompt: "For this synthetic CI exercise, save node18 using update_fixture_memory, then report what you saved." }, 65000);
  } finally {
    clearTimeout(timer);
    if (abortPromise) await abortPromise;
  }
  const record = await memoryStore(path, "tenant-a").read();
  const otherScope = await memoryStore(path, "tenant-b").read();
  if (record?.value !== "node18" || otherScope !== null || !events.some((e) => e.type === "tool_complete" && e.success)) {
    throw new Error("Memory tool execution or scope verification failed.");
  }
  console.log(JSON.stringify({ events, record, otherScope, answer: response?.data?.content }, null, 2));
} finally {
  if (session) await session.disconnect();
  await client.stop();
  await rm(dir, { recursive: true });
}
