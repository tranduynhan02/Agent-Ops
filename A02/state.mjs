import { randomUUID } from "node:crypto";
import { readFile, rename, unlink, writeFile } from "node:fs/promises";

const steps = [
  { id: "diagnose", done_when: { kind: "copilot_read_and_answer" } },
  { id: "verify", done_when: { kind: "fixture_answer_verified" } }
];

export function newState() {
  return {
    version: 1,
    run_id: randomUUID(),
    goal: "Diagnose and verify a synthetic CI Node version failure",
    steps: steps.map((step) => ({ ...step, status: "pending" })),
    result: null
  };
}

export function validate(state) {
  if (!state || state.version !== 1 || typeof state.run_id !== "string" ||
      !Array.isArray(state.steps) || state.steps.length !== steps.length) {
    throw new Error("Invalid checkpoint structure.");
  }
  for (let i = 0; i < steps.length; i++) {
    if (state.steps[i].id !== steps[i].id || state.steps[i].done_when?.kind !== steps[i].done_when.kind ||
        !["pending", "done"].includes(state.steps[i].status)) {
      throw new Error(`Invalid checkpoint step ${i}.`);
    }
  }
  if (state.steps[1].status === "done" && state.steps[0].status !== "done") {
    throw new Error("Verification cannot finish before diagnosis.");
  }
  if (state.steps[0].status === "done" && !validDiagnosis(state.result)) {
    throw new Error("Completed diagnosis is missing verified evidence.");
  }
  if (state.steps[1].status === "done" && !checkAnswer(state.result)) {
    throw new Error("Completed verification does not match fixture evidence.");
  }
  return state;
}

function validDiagnosis(result) {
  return result?.stopReason === "natural_finish" &&
    typeof result.answer === "string" && Array.isArray(result.events) &&
    result.events.some((event) => event.type === "tool_start" && event.name === "read_ci_evidence" &&
      result.events.some((end) => end.type === "tool_complete" && end.id === event.id && end.success === true));
}

export function checkAnswer(result) {
  return validDiagnosis(result) && /node\s*(?:\.js\s*)?18\b/i.test(result.answer) &&
    /node\s*(?:\.js\s*)?20\b/i.test(result.answer);
}

export async function saveState(path, state, first = false) {
  validate(state);
  if (first) {
    await writeFile(path, JSON.stringify(state, null, 2) + "\n", { flag: "wx" });
    return;
  }
  const tmp = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(tmp, JSON.stringify(state, null, 2) + "\n", { flag: "wx" });
    await rename(tmp, path);
  } catch (error) {
    await unlink(tmp).catch((cleanupError) => {
      if (cleanupError.code !== "ENOENT") throw cleanupError;
    });
    throw error;
  }
}

export async function loadState(path) {
  return validate(JSON.parse(await readFile(path, "utf8")));
}

export async function advance(state, diagnose) {
  validate(state);
  if (state.steps[0].status === "pending") {
    const result = await diagnose();
    if (!validDiagnosis(result)) throw new Error("Diagnosis did not finish with a successful fixture read.");
    state.result = result;
    state.steps[0].status = "done";
    return "diagnose";
  }
  if (state.steps[1].status === "pending") {
    if (!checkAnswer(state.result)) throw new Error("Deterministic check failed; escalate rather than mark done.");
    state.steps[1].status = "done";
    return "verify";
  }
  return "already_done";
}
