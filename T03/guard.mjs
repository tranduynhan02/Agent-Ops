import { readFile } from "node:fs/promises";

const policy = JSON.parse(await readFile(new URL("./policy.json", import.meta.url), "utf8"));

export async function guardedCall(client, name, args, { approve, audit = () => {} } = {}) {
  const decision = Object.hasOwn(policy.tools, name) ? policy.tools[name] : policy.default;
  if (!["allow", "ask", "deny"].includes(decision)) {
    throw new Error("Invalid policy decision");
  }

  if (decision === "deny") {
    audit({ event: "tool_call", decision, outcome: "blocked" });
    return { is_error: true, reason: "Permission denied. Use search_issues for read-only access." };
  }

  if (decision === "ask") {
    const approved = typeof approve === "function" && await approve(name) === true;
    if (!approved) {
      audit({ event: "tool_call", decision, outcome: "approval_required" });
      return { is_error: true, reason: "Approval required; no tool call was made." };
    }
    audit({ event: "tool_call", decision, outcome: "not_implemented" });
    return { is_error: true, reason: "Approved action is not implemented in this read-only exercise." };
  }

  const result = await client.callTool({ name, arguments: args });
  audit({ event: "tool_call", decision, outcome: result.isError ? "tool_error" : "completed" });
  return result.isError
    ? { is_error: true, reason: "Tool rejected the request. Check the tool input schema and retry." }
    : { is_error: false, content: result.content };
}
