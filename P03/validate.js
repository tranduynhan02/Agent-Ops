const fs = require("node:fs");
const path = require("node:path");
const Ajv = require("ajv");

const schema = JSON.parse(fs.readFileSync(path.join(__dirname, "schema.json"), "utf8"));
const checkSchema = new Ajv({ allErrors: true }).compile(schema);

function validate(raw, cases) {
  const rows = JSON.parse(raw);
  if (!checkSchema(rows)) {
    throw new Error(`JSON Schema: ${JSON.stringify(checkSchema.errors)}`);
  }
  if (rows.length !== cases.length) {
    throw new Error(`Expected ${cases.length} results; got ${rows.length}`);
  }
  for (const [index, row] of rows.entries()) {
    if (row.id !== cases[index].id) {
      throw new Error(`Unexpected ID at index ${index}: ${row.id}`);
    }
  }
  return rows.map((row, index) => ({
    id: row.id,
    actual: row.label,
    expected: cases[index].expected,
    matchesExpected: row.label === cases[index].expected
  }));
}

if (require.main === module) {
  const cases = JSON.parse(fs.readFileSync(path.join(__dirname, "cases.json"), "utf8"));
  const raw = fs.readFileSync(path.join(__dirname, "output.json"), "utf8");
  const results = validate(raw, cases);
  for (const row of results) {
    console.log(`${row.id}: expected=${row.expected}, actual=${row.actual}, match=${row.matchesExpected}`);
  }
  if (results.some((row) => !row.matchesExpected)) {
    process.exitCode = 1;
  }
}

module.exports = { validate };
