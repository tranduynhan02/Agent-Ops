import { DatabaseSync } from "node:sqlite";
import { openRun } from "./durable.ts";

const [path, boundary] = process.argv.slice(2);
if (boundary === "before") {
  const db = new DatabaseSync(path);
  db.exec("BEGIN IMMEDIATE");
  db.prepare("INSERT INTO effects (run_id, step_id, report) VALUES (?, ?, ?)")
    .run("crash-run", "write_report", "Synthetic CI uses Node 18 while package requires Node >=20.");
  console.log("transaction-open");
} else if (boundary === "after") {
  const run = openRun(path);
  run.saveReport("after-run");
  run.close();
  console.log("transaction-committed");
} else {
  throw new Error("Specify a transaction boundary.");
}
setInterval(() => {}, 1000);
