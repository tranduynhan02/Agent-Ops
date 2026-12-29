import { connectClient } from "../T02/client.js";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export async function makeToolResultMessage(client, calls) {
  if (!Array.isArray(calls) || calls.length === 0 ||
      calls.some((call) => typeof call.id !== "string" || call.id.length === 0) ||
      new Set(calls.map((call) => call.id)).size !== calls.length) {
    throw new Error("Provide at least one tool call with a unique, non-empty id.");
  }

  const content = await Promise.all(calls.map(async (call) => {
    try {
      const result = await client.callTool({ name: call.name, arguments: call.arguments });
      return {
        type: "tool_result",
        tool_use_id: call.id,
        is_error: result.isError === true,
        content: result.isError
          ? "Tool call failed. Check the tool name and input schema before retrying."
          : result.content
      };
    } catch (error) {
      console.error("Tool call failed before a result was received:", error instanceof Error ? error.name : "UnknownError");
      return {
        type: "tool_result",
        tool_use_id: call.id,
        is_error: true,
        content: "Tool call failed before returning a result. Check the connection and retry."
      };
    }
  }));
  return { role: "user", content };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const client = await connectClient();
  try {
    const assistant = {
      role: "assistant",
      content: [
        { type: "tool_use", id: "call-read", name: "search_issues", arguments: { query: "login", limit: 1 } },
        { type: "tool_use", id: "call-invalid", name: "search_issues", arguments: { query: "", limit: 1 } }
      ]
    };
    const next = await makeToolResultMessage(client, assistant.content);
    console.log(JSON.stringify({ assistant, next }, null, 2));
  } finally {
    await client.close();
  }
}
