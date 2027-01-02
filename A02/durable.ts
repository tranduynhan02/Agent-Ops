import { DatabaseSync } from "node:sqlite";

type StepId = "diagnose" | "collect_evidence" | "write_report";
type StepStatus = "pending" | "done" | "failed";
type Step = { id: StepId; status: StepStatus; done_when: "ci_evidence" | "report_saved" };
type Plan = { runId: string; steps: Step[]; evidence: string | null };

function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== "object" || !("runId" in value) || typeof value.runId !== "string" ||
      !("evidence" in value) || (value.evidence !== null && typeof value.evidence !== "string") ||
      !("steps" in value) || !Array.isArray(value.steps)) return false;
  const ids = new Set<string>();
  return value.steps.every((step: unknown) => {
    if (!step || typeof step !== "object" || !("id" in step) || typeof step.id !== "string" ||
        !["diagnose", "collect_evidence", "write_report"].includes(step.id) || ids.has(step.id) ||
        !("status" in step) || !["pending", "done", "failed"].some((s) => s === step.status) ||
        !("done_when" in step) ||
        step.done_when !== (step.id === "write_report" ? "report_saved" : "ci_evidence")) return false;
    ids.add(step.id);
    return true;
  }) && ids.has("diagnose") && ids.has("write_report");
}

export function openRun(path: string) {
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE IF NOT EXISTS plans (run_id TEXT PRIMARY KEY, state TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS effects (
      run_id TEXT NOT NULL, step_id TEXT NOT NULL, report TEXT NOT NULL,
      PRIMARY KEY (run_id, step_id)
    );`);
  function transaction<T>(action: () => T): T {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = action();
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  function load(runId: string): Plan {
    const row = db.prepare("SELECT state FROM plans WHERE run_id = ?").get(runId);
    if (!row || typeof row.state !== "string") throw new Error("Run not found.");
    const plan: unknown = JSON.parse(row.state);
    if (!isPlan(plan) || plan.runId !== runId) throw new Error("Invalid plan.");
    return plan;
  }
  function save(plan: Plan) {
    db.prepare("UPDATE plans SET state = ? WHERE run_id = ?").run(JSON.stringify(plan), plan.runId);
  }
  return {
    init(runId: string) {
      if (!runId) throw new Error("Run ID required.");
      const plan: Plan = {
        runId,
        evidence: null,
        steps: [
          { id: "diagnose", status: "pending", done_when: "ci_evidence" },
          { id: "write_report", status: "pending", done_when: "report_saved" }
        ]
      };
      db.prepare("INSERT INTO plans (run_id, state) VALUES (?, ?)").run(runId, JSON.stringify(plan));
    },
    diagnose(runId: string, evidence: string) {
      return transaction(() => {
        const plan = load(runId);
        const step = plan.steps.find((s) => s.id === "diagnose");
        if (!step || step.status !== "pending") throw new Error("Diagnosis is not pending.");
        if (!evidence.includes("EBADENGINE") || !evidence.includes("Node >=20") || !evidence.includes("Node 18")) {
          step.status = "failed";
          plan.steps.splice(1, 0, { id: "collect_evidence", status: "pending", done_when: "ci_evidence" });
        } else {
          step.status = "done";
          plan.evidence = evidence;
        }
        save(plan);
        return plan;
      });
    },
    collectEvidence(runId: string, evidence: string) {
      return transaction(() => {
        const plan = load(runId);
        const step = plan.steps.find((s) => s.id === "collect_evidence");
        if (!step || step.status !== "pending") throw new Error("No evidence collection pending.");
        if (!evidence.includes("EBADENGINE") || !evidence.includes("Node >=20") || !evidence.includes("Node 18")) throw new Error("Evidence check failed.");
        step.status = "done";
        plan.evidence = evidence;
        save(plan);
        return plan;
      });
    },
    saveReport(runId: string, simulateCrash = false) {
      return transaction(() => {
        const plan = load(runId);
        const step = plan.steps.find((s) => s.id === "write_report");
        if (!step || !plan.evidence) throw new Error("Verified evidence required before report.");
        const report = "Synthetic CI uses Node 18 while package requires Node >=20.";
        db.prepare("INSERT INTO effects (run_id, step_id, report) VALUES (?, ?, ?) ON CONFLICT DO NOTHING")
          .run(runId, step.id, report);
        if (simulateCrash) throw new Error("Simulated interruption before commit.");
        const row = db.prepare("SELECT report FROM effects WHERE run_id = ? AND step_id = ?").get(runId, step.id);
        if (row?.report !== report) throw new Error("Report verification failed.");
        step.status = "done";
        save(plan);
        return plan;
      });
    },
    inspect(runId: string) {
      return {
        plan: load(runId),
        effects: db.prepare("SELECT run_id, step_id, report FROM effects WHERE run_id = ?").all(runId)
      };
    },
    close() { db.close(); }
  };
}
