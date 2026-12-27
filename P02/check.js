const fs = require("node:fs");
const path = require("node:path");

const read = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, file), "utf8"));
const cases = read("holdout.json");
const labels = new Set(["ui", "auth", "performance", "data", "other"]);

for (const version of ["v1", "v2"]) {
  const rows = read(`output-${version}.json`);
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
