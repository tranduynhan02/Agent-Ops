import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CopilotClient, defineTool } from "../A01/node_modules/@microsoft/copilot-sdk/dist/index.js";
import { openFixtureMemory } from "./sqlite-memory.mjs";

const path = fileURLToPath(new URL("./fixture-memory.sqlite", import.meta.url));
if (process.argv[2] === "--read-back") {
  if (!existsSync(path)) throw new Error("Run the demo before reading the persistent fixture.");
  const a = openFixtureMemory(path, "user-a");
  const b = openFixtureMemory(path, "user-b");
  try {
    console.log(JSON.stringify({ userA: a.read(), userB: b.read() }));
  } finally {
    a.close();
    b.close();
  }
} else {
  if (process.argv.length !== 2) throw new Error("Use no arguments or --read-back.");
  const store = openFixtureMemory(path, "user-a");
  const events = [];
  const tool = defineTool("update_fixture_memory", {
    description: "Save a synthetic CI runtime for the host-selected synthetic user.",
    parameters: {
      type: "object",
      properties: { value: { type: "string", enum: ["node18", "node20"] } },
      required: ["value"],
      additionalProperties: false
    },
    skipPermission: true,
    handler: async ({ value }) => {
      const record = store.update(value);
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
      workingDirectory: fileURLToPath(new URL(".", import.meta.url)),
      enableConfigDiscovery: false,
      instructions: { skipCustomInstructions: true },
      skills: { enabled: false },
      extensions: { enabled: false },
      tools: { definitions: [tool], availableTools: ["update_fixture_memory"] },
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
      response = await session.sendAndWait({ prompt: "For this synthetic CI exercise, save node20 using update_fixture_memory, then report what you saved." }, 65000);
    } finally {
      clearTimeout(timer);
      if (abortPromise) await abortPromise;
    }
    const readBack = JSON.parse(execFileSync(process.execPath, [fileURLToPath(import.meta.url), "--read-back"], { encoding: "utf8" }));
    if (readBack.userA?.value !== "node20" || readBack.userB !== null ||
        !events.some((event) => event.type === "tool_complete" && event.success)) {
      throw new Error("Tool execution or fresh-process read-back failed.");
    }
    console.log(JSON.stringify({ events, readBack, answer: response?.data?.content }, null, 2));
  } finally {
    if (session) await session.disconnect();
    await client.stop();
    store.close();
  }
}
