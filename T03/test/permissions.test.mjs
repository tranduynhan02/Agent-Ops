import test from "node:test";
import assert from "node:assert/strict";
import { connectClient } from "../../T02/client.js";
import { guardedCall } from "../guard.mjs";

test("host allows reads, rejects deletion and unknown calls, asks before export", async () => {
  const client = await connectClient();
  const audit = [];
  const token = "synthetic-token-never-log-this";
  try {
    const read = await guardedCall(client, "search_issues", { query: "login", limit: 1 }, { audit: (entry) => audit.push(entry) });
    assert.equal(read.is_error, false);
    const before = JSON.parse(read.content[0].text);
    const denied = await guardedCall(client, "delete_issue", { issue_number: 1, token }, { audit: (entry) => audit.push(entry) });
    assert.equal(denied.is_error, true);
    assert.match(denied.reason, /Permission denied/);
    assert.equal((await guardedCall(client, "unlisted_action", {})).is_error, true);
    let approvalRequested = false;
    const asked = await guardedCall(client, "export_report", {}, {
      approve: () => { approvalRequested = true; return false; }
    });
    assert.equal(approvalRequested, true);
    assert.match(asked.reason, /Approval required/);
    const afterApproval = await guardedCall(client, "export_report", {}, { approve: () => true });
    assert.match(afterApproval.reason, /not implemented/);
    const direct = await client.callTool({ name: "delete_issue", arguments: { issue_number: 1 } });
    assert.equal(direct.isError, true);
    const after = await guardedCall(client, "search_issues", { query: "login", limit: 1 });
    assert.deepEqual(JSON.parse(after.content[0].text), before);
    assert.equal(JSON.stringify(audit).includes(token), false);
  } finally {
    await client.close();
  }
});
