import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { CopilotClient, defineTool } from "@microsoft/copilot-sdk";
import { createLimits } from "./limits.mjs";

const fixtures = JSON.parse(await readFile(new URL("./fixtures.json", import.meta.url), "utf8"));
const caseIndex = process.argv.indexOf("--case");
const caseId = caseIndex === -1 ? "node-version" : process.argv[caseIndex + 1];
if (!caseId || !Object.hasOwn(fixtures, caseId)) throw new Error("Specify a known synthetic case after --case.");
const feedbackIndex = process.argv.indexOf("--feedback");
const feedback = feedbackIndex === -1 ? "" : process.argv[feedbackIndex + 1];
if (typeof feedback !== "string" || feedback.length > 500) throw new Error("Feedback must be a string of at most 500 characters.");
const maxSteps = process.argv.includes("--prove-limit") ? 1 : 15;
const limits = createLimits({ maxSteps });
const events = [];
let stopReason = null;
let session;
let timer;
let abortPromise;
const started = performance.now();

function stop(reason) {
  if (stopReason) return;
  stopReason = reason;
  if (session) {
    abortPromise = session.abort().catch((error) => {
      events.push({ type: "abort_error", message: error.message });
    });
  }
}

const inspect = defineTool("read_ci_evidence", {
  description: "Read a synthetic CI failure log and configuration. No real CI or file access.",
  parameters: {
    type: "object",
    properties: { case_id: { type: "string", enum: [caseId] } },
    required: ["case_id"],
    additionalProperties: false
  },
  skipPermission: true,
  handler: ({ case_id }) => {
    if (case_id !== caseId) throw new Error("Unknown synthetic CI case for this run.");
    return fixtures[case_id];
  }
});
const escalate = defineTool("escalate_to_human", {
  description: "Escalate when evidence is insufficient or a real-world action requires approval.",
  parameters: {
    type: "object",
    properties: { reason: { type: "string" } },
    required: ["reason"],
    additionalProperties: false
  },
  skipPermission: true,
  isTerminal: true,
  handler: ({ reason }) => {
    if (typeof reason !== "string" || !reason.trim()) throw new Error("Provide a reason for escalation.");
    events.push({ type: "human_escalation", reason });
    stopReason = "human_escalation";
    return { status: "needs_human", reason };
  }
});

const baseDirectory = await mkdtemp(join(tmpdir(), "aim-a01-"));
const client = new CopilotClient({ mode: "coding-agent" });
try {
  await client.start();
  session = await client.createSession({
    model: "gpt-6.1-terra",
    workingDirectory: baseDirectory,
    enableConfigDiscovery: false,
    instructions: { skipCustomInstructions: true },
    skills: { enabled: false },
    extensions: { enabled: false },
    systemMessage: {
      mode: "replace",
      content: "You diagnose synthetic CI failures. Read fixture evidence before answering. Be concise. Never modify CI or run commands. Escalate if evidence is insufficient."
    },
    tools: { definitions: [inspect, escalate], availableTools: ["read_ci_evidence", "escalate_to_human"] },
    permissions: { onRequest: async () => ({ kind: "denied-by-rules" }) },
    execution: { maxToolTurns: limits.maxSteps },
    inference: { allowMultipleToolCalls: false },
    hooks: {
      enableRepositoryHooks: false,
      handlers: {
        onPreToolUse: (input) => {
          const reason = limits.beforeTool(input.toolName, input.toolArgs);
          if (reason) {
            stop(reason);
            return { permissionDecision: "deny", permissionDecisionReason: "Repeated call without progress; stopping." };
          }
        }
      }
    }
  });
  const accounts = await client.rpc.account.list();
  if (accounts.length !== 1) {
    throw new Error("Expected exactly one saved Copilot account; select an account before running.");
  }
  await session.rpc.account.setActive({ accountId: accounts[0].accountId });
  session.on((event) => {
    if (event.type === "assistant.usage") {
      const { inputTokens, outputTokens } = event.data;
      events.push({ type: "usage", inputTokens, outputTokens });
      const reason = limits.observeUsage(inputTokens, outputTokens);
      if (reason) stop(reason);
    } else if (event.type === "tool.execution_start") {
      events.push({ type: "tool_start", name: event.data.toolName, id: event.data.toolCallId });
    } else if (event.type === "tool.execution_complete") {
      events.push({ type: "tool_complete", id: event.data.toolCallId, success: event.data.success });
    } else if (event.type === "session.error") {
      events.push({ type: "session_error", errorType: event.data.errorType, message: event.data.message });
      if (event.data.errorType === "max_tool_turns") stopReason = "step_limit";
    }
  });
  timer = setTimeout(() => stop("time_limit"), limits.maxMs);
  let answer;
  try {
    const result = await session.sendAndWait({
      prompt: `For case ${caseId}, read the synthetic CI evidence and report the observed failure. Recommend a safe next step without making changes. If the underlying cause is uncertain, say so and suggest investigation rather than guessing; escalate only if an actual external action requires approval.${feedback ? ` Previous deterministic check feedback: ${feedback}` : ""}`
    }, limits.maxMs + 5000);
    answer = result?.data?.content;
    if (!stopReason) stopReason = answer ? "natural_finish" : "missing_response";
  } catch (error) {
    if (!stopReason) {
      stopReason = "runtime_error";
      events.push({ type: "runtime_error", message: error.message });
    }
  }
  if (abortPromise) await abortPromise;
  console.log(JSON.stringify({
    scenario: `synthetic CI: ${caseId}`,
    model: "gpt-6.1-terra",
    limits: { maxSteps: limits.maxSteps, maxTokens: limits.maxTokens, maxMs: limits.maxMs },
    tokenLimit: "observed after model calls; not a hard cap",
    stopReason,
    tokensObserved: limits.tokens,
    durationMs: Math.round(performance.now() - started),
    events,
    answer
  }, null, 2));
  if (["runtime_error", "missing_response", "usage_unavailable"].includes(stopReason)) process.exitCode = 1;
} finally {
  if (timer) clearTimeout(timer);
  if (session) await session.disconnect();
  await client.stop();
  await rm(baseDirectory, { recursive: true });
}
