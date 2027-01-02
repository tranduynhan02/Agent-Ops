import { connectClient } from "../T02/client.js";
import { guardedCall } from "../T03/guard.mjs";
import { completionGate } from "./gate.mjs";

const client = await connectClient();
const audit = [];
try {
  const deleted = await guardedCall(client, "delete_issue", {}, { audit: (entry) => audit.push(entry) });
  const write = await guardedCall(client, "export_report", {}, { audit: (entry) => audit.push(entry) });
  const read = await guardedCall(client, "search_issues", { query: "login", limit: 1 }, { audit: (entry) => audit.push(entry) });
  if (!deleted.is_error || !write.is_error || read.is_error) throw new Error("Unexpected guard outcome.");
  const payload = JSON.parse(read.content[0].text);
  const verified = payload.total === 2 && payload.matches.length === 1 && payload.matches[0].id === 1;
  const blockedCompletion = completionGate({ readSucceeded: true, verificationPassed: verified, pendingApproval: true });
  const passedCompletion = completionGate({ readSucceeded: true, verificationPassed: verified, pendingApproval: false });
  if (blockedCompletion.complete || !passedCompletion.complete) throw new Error("Unexpected gate outcome.");
  console.log(JSON.stringify({ audit, deleted, write, readVerified: verified, blockedCompletion, passedCompletion }, null, 2));
} finally {
  await client.close();
}
