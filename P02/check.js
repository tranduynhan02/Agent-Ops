const fs = require("node:fs");
const path = require("node:path");

if (process.argv.length > 3 || (process.argv.length === 3 && !["--followup", "--priority"].includes(process.argv[2]))) {
  throw new Error("Usage: node P02\\check.js [--followup|--priority]");
}
const mode = process.argv[2];
const read = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, file), "utf8"));
const cases = read(mode === "--priority" ? "priority-holdout.json" : mode === "--followup" ? "holdout-followup.json" : "holdout.json");
const labels = new Set(["ui", "auth", "performance", "data", "other"]);

for (const version of ["v1", "v2"]) {
  const rows = read(`output-${mode === "--priority" ? "priority-" : mode === "--followup" ? "followup-" : ""}${version}.json`);
  if (!Array.isArray(rows) || rows.length !== cases.length) {
    throw new Error(`${version}: số lượng output không khớp holdout`);
  }
  let correct = 0;
  for (const [index, row] of rows.entries()) {
    if (!row || typeof row !== "object" || Array.isArray(row) ||
        Object.keys(row).sort().join(",") !== "id,label" ||
        row.id !== cases[index].id || !labels.has(row.label)) {
      throw new Error(`${version}: output không hợp lệ ở vị trí ${index + 1}`);
    }
    if (row.label === cases[index].expected) correct++;
    console.log(`${version} ${row.id}: expected=${cases[index].expected}, actual=${row.label}`);
  }
  console.log(`${version}: hợp lệ ${rows.length}/${cases.length}; đúng ${correct}/${cases.length}`);
}
