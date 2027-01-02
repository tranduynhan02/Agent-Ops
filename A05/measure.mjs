import { mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { CopilotClient } from "../A01/node_modules/@microsoft/copilot-sdk/dist/index.js";

const fixtures = JSON.parse(await readFile(new URL("../A01/fixtures.json", import.meta.url), "utf8"));
const current = fixtures["node-version"];
const stale = Array.from({ length: 60 }, (_, i) =>
  `Old synthetic tool result ${i + 1}: previous unrelated CI job installed packages, finished tests, and archived its logs.`
).join("\n");
const question = `Current CI evidence:\n${JSON.stringify(current)}\nState the observed mismatch and one safe next step. Do not execute changes.`;
const client = new CopilotClient({ mode: "coding-agent" });
const workdir = await mkdtemp(join(tmpdir(), "aim-a05-"));
const results = [];

try {
  await client.start();
  const accounts = await client.rpc.account.list();
  if (accounts.length !== 1) throw new Error("Expected one configured Copilot account.");
  for (const [label, prompt] of [
    ["before", `Stale synthetic tool results:\n${stale}\n\n${question}`],
    ["after", question]
  ]) {
    const session = await client.createSession({
      model: "gpt-6.1-terra",
      workingDirectory: workdir,
      enableConfigDiscovery: false,
      instructions: { skipCustomInstructions: true },
      skills: { enabled: false },
      extensions: { enabled: false },
      systemMessage: { mode: "replace", content: "Diagnose synthetic CI evidence only. Never make changes." },
      tools: { availableTools: [] },
      permissions: { onRequest: async () => ({ kind: "denied-by-rules" }) },
      execution: { maxToolTurns: 1 },
      hooks: { enableRepositoryHooks: false }
    });
    try {
      await session.rpc.account.setActive({ accountId: accounts[0].accountId });
      const usage = [];
      session.on((event) => {
        if (event.type === "assistant.usage") {
          usage.push({ inputTokens: event.data.inputTokens, outputTokens: event.data.outputTokens });
        }
      });
      let abortPromise;
      const timer = setTimeout(() => { abortPromise = session.abort(); }, 60000);
      let response;
      try {
        response = await session.sendAndWait({ prompt }, 65000);
      } finally {
        clearTimeout(timer);
        if (abortPromise) await abortPromise;
      }
      const answer = response?.data?.content;
      if (!answer || usage.length !== 1 || !Number.isFinite(usage[0].inputTokens) || !Number.isFinite(usage[0].outputTokens)) {
        throw new Error(`Missing response or single-call usage for ${label}.`);
      }
      results.push({ label, usage: usage[0], answer });
    } finally {
      await session.disconnect();
    }
  }
  console.log(JSON.stringify({
    description: "Independent sessions; identical current evidence and system prefix; synthetic stale results omitted after cleanup.",
    model: "gpt-6.1-terra",
    results
  }, null, 2));
} finally {
  await client.stop();
  await rm(workdir, { recursive: true });
}
