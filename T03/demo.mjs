import { connectClient } from "../T02/client.js";
import { guardedCall } from "./guard.mjs";

const client = await connectClient();
const audit = [];
try {
  const allowed = await guardedCall(client, "search_issues", { query: "login", limit: 1 }, { audit: (entry) => audit.push(entry) });
  const denied = await guardedCall(client, "delete_issue", { issue_number: 1 }, { audit: (entry) => audit.push(entry) });
  const asked = await guardedCall(client, "export_report", {}, { audit: (entry) => audit.push(entry) });
  const direct = await client.callTool({ name: "delete_issue", arguments: { issue_number: 1 } });
  const after = await guardedCall(client, "search_issues", { query: "login", limit: 1 });
  if (allowed.is_error || !denied.is_error || !asked.is_error || !direct.isError ||
      JSON.stringify(allowed.content) !== JSON.stringify(after.content)) {
    throw new Error("Permission demonstration did not produce the expected results");
  }
  console.log(JSON.stringify({
    policy: { search_issues: "allow", delete_issue: "deny", export_report: "ask", unknown: "deny" },
    allowed,
    denied,
    asked,
    direct_server_call: { is_error: direct.isError, message: direct.content[0].text },
    read_result_unchanged: true,
    audit
  }, null, 2));
} finally {
  await client.close();
}
