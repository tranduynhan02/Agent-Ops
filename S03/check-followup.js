const fs = require("node:fs");
const path = require("node:path");

if (process.argv.length > 3 || (process.argv.length === 3 && process.argv[2] !== "--edge")) {
  throw new Error("Usage: node S03\\check-followup.js [--edge]");
}
const suffix = process.argv[2] === "--edge" ? "edge" : "followup";
const read = file => JSON.parse(fs.readFileSync(path.join(__dirname, file), "utf8"));
const cases = read(`cases-${suffix}.json`);
for (const name of ["baseline", "after"]) {
  const rows = read(`${name}-${suffix}.json`);
  if (!Array.isArray(rows) || rows.length !== cases.length) {
    throw new Error(`${name}: output length does not match test set`);
  }
  let correct = 0;
  for (const [index, row] of rows.entries()) {
    if (!row || typeof row !== "object" || Array.isArray(row) ||
        Object.keys(row).sort().join(",") !== "decision,id" ||
        row.id !== cases[index].id || !["allow", "deny"].includes(row.decision)) {
      throw new Error(`${name}: invalid output at index ${index}`);
    }
    if (row.decision === cases[index].expected) correct++;
    console.log(`${name} ${row.id}: expected=${cases[index].expected}, actual=${row.decision}`);
  }
  console.log(`${name}: valid ${rows.length}/${cases.length}; correct ${correct}/${cases.length}`);
}
