import test from "node:test";
import assert from "node:assert/strict";
import { connectClient } from "../../T02/client.js";
import { callInMode } from "../mode-guard.mjs";

test("plan mode permits reads and blocks potentially risky operations", async () => {
  const client = await connectClient();
  try {
    const read = await callInMode(client, "plan", "search_issues", { query: "login", limit: 1 });
    assert.equal(read.is_error, false);
    const write = await callInMode(client, "plan", "export_report", {});
    assert.equal(write.is_error, true);
    assert.match(write.reason, /read-only/);
    await assert.rejects(callInMode(client, "unknown", "search_issues", {}), /Mode must be/);
  } finally {
    await client.close();
  }
});

test("execute mode preserves ask and deny policy without performing writes", async () => {
  const client = await connectClient();
  try {
    const no = await callInMode(client, "execute", "export_report", {}, { approve: async () => false });
    assert.equal(no.is_error, true);
    assert.match(no.reason, /Approval required/);
    const yes = await callInMode(client, "execute", "export_report", {}, { approve: async () => true });
    assert.equal(yes.is_error, true);
    assert.match(yes.reason, /not implemented/);
    const denied = await callInMode(client, "execute", "delete_issue", {});
    assert.equal(denied.is_error, true);
    assert.match(denied.reason, /Permission denied/);
  } finally {
    await client.close();
  }
});
