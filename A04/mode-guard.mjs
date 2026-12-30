import { guardedCall } from "../T03/guard.mjs";

export async function callInMode(client, mode, tool, args, options) {
  if (!["plan", "execute"].includes(mode)) throw new Error("Mode must be plan or execute.");
  if (mode === "plan" && tool !== "search_issues") {
    return { is_error: true, reason: "Planning mode is read-only. Switch to execute mode and request approval if needed." };
  }
  return guardedCall(client, tool, args, options);
}
