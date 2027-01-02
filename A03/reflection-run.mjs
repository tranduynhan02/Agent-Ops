import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { grade } from "./grade.mjs";
import { reflect } from "./reflection.mjs";

const execute = promisify(execFile);
const cases = JSON.parse(await readFile(new URL("./cases-v3.json", import.meta.url), "utf8"));
const testCase = cases.find((item) => item.id === "node-version");
if (!testCase) throw new Error("Missing fixture grading rule.");
const report = await reflect(async ({ round, feedback }) => {
  const args = [fileURLToPath(new URL("../A01/run.mjs", import.meta.url)), "--case", testCase.id];
  if (round === 1) args.push("--prove-limit");
  if (feedback) args.push("--feedback", feedback);
  const { stdout } = await execute(process.execPath, args, { timeout: 75000, maxBuffer: 1024 * 1024 });
  return JSON.parse(stdout);
}, (result) => grade(testCase, result));
console.log(JSON.stringify({ caseId: testCase.id, rubric: "v3", initialCondition: "one model turn", ...report }, null, 2));
