import { connectClient } from "../T02/client.js";
import { callInMode } from "./mode-guard.mjs";

const client = await connectClient();
try {
  const toolList = await client.listTools();
  const read = await callInMode(client, "plan", "search_issues", { query: "login", limit: 1 });
  const planWrite = await callInMode(client, "plan", "export_report", {});
  const unapproved = await callInMode(client, "execute", "export_report", {}, { approve: async () => false });
  const approved = await callInMode(client, "execute", "export_report", {}, { approve: async () => true });
  const denied = await callInMode(client, "execute", "delete_issue", {});
  if (read.is_error || !planWrite.is_error || !unapproved.is_error || !approved.is_error || !denied.is_error) {
    throw new Error("Unexpected permission result.");
  }
  console.log(JSON.stringify({
    toolList: toolList.tools.map((tool) => tool.name),
    planRead: JSON.parse(read.content[0].text),
    planWrite,
    executeUnapproved: unapproved,
    executeApproved: approved,
    executeDenied: denied
  }, null, 2));
} finally {
  await client.close();
}
