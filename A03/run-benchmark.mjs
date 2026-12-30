import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { grade, metrics } from "./grade.mjs";

const execute = promisify(execFile);
const [output, version = "v1"] = process.argv.slice(2);
if (!output || !["v1", "v2"].includes(version)) {
  throw new Error("Usage: node A03\\run-benchmark.mjs <new-output-file> [v1|v2]");
}
const cases = JSON.parse(await readFile(new URL(version === "v2" ? "./cases-v2.json" : "./cases.json", import.meta.url), "utf8"));
const record = {
  benchmark: "five synthetic CI cases",
  version,
  k: 3,
  status: "running",
  results: []
};
await writeFile(output, JSON.stringify(record, null, 2) + "\n", { flag: "wx" });
try {
  for (const testCase of cases) {
    for (let trial = 1; trial <= record.k; trial++) {
      const { stdout } = await execute(process.execPath, [
        fileURLToPath(new URL("../A01/run.mjs", import.meta.url)),
        "--case", testCase.id
      ], { timeout: 75000, maxBuffer: 1024 * 1024 });
      const result = JSON.parse(stdout);
      record.results.push({ caseId: testCase.id, trial, result, grade: grade(testCase, result) });
      await writeFile(output, JSON.stringify(record, null, 2) + "\n");
      console.error(`Finished ${testCase.id} trial ${trial}/${record.k}`);
    }
  }
  record.metrics = metrics(cases, record.results, record.k);
  record.status = "complete";
  await writeFile(output, JSON.stringify(record, null, 2) + "\n");
  console.log(JSON.stringify({ status: record.status, passAtK: record.metrics.passAtK, passPowK: record.metrics.passPowK }));
} catch (error) {
  record.status = "interrupted";
  await writeFile(output, JSON.stringify(record, null, 2) + "\n");
  throw error;
}
