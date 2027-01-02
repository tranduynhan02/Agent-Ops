import { readFile } from "node:fs/promises";

const source = JSON.parse(await readFile(new URL("../A03/results-v2.json", import.meta.url), "utf8"));
if (source.version !== "v2" || source.results.length !== 15) throw new Error("Unexpected benchmark source.");
const traces = source.results.map(({ caseId, trial, result, grade }) => {
  const usage = result.events.filter((event) => event.type === "usage");
  return {
    traceId: `a03-v2-${caseId}-${trial}`,
    traceIdSource: "derived from benchmark case and trial, not an SDK trace ID",
    caseId,
    trial,
    model: result.model,
    durationMs: result.durationMs,
    stopReason: result.stopReason,
    tokensObserved: usage.length ? result.tokensObserved : null,
    events: result.events,
    grade
  };
});
console.log(JSON.stringify({ source: "A03/results-v2.json", traces }, null, 2));
