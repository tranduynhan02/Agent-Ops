const fs = require("node:fs");
const path = require("node:path");
const Ajv2020 = require("../P03/node_modules/ajv/dist/2020");

const schema = JSON.parse(fs.readFileSync(path.join(__dirname, "schema.json"), "utf8"));
const checkSchema = new Ajv2020({ allErrors: true }).compile(schema);

function consumeValidatedOutput(raw, source, consume) {
  if (typeof raw !== "string" || typeof source !== "string" || typeof consume !== "function") {
    throw new TypeError("Expected raw JSON, source text and a consumer function");
  }

  const output = JSON.parse(raw);
  if (!checkSchema(output)) {
    throw new Error(`JSON Schema: ${JSON.stringify(checkSchema.errors)}`);
  }
  for (const [index, criterion] of output.criteria.entries()) {
    const idNumber = Number(criterion.id.slice(3));
    if (!Number.isSafeInteger(idNumber) || idNumber < 1 || idNumber > output.criteria.length) {
      throw new Error(`ID ${criterion.id} is outside the valid range`);
    }
    const expectedId = `AC-${String(index + 1).padStart(2, "0")}`;
    if (criterion.id !== expectedId) {
      throw new Error(`Expected ID ${expectedId}, got ${criterion.id}`);
    }
    if (!source.includes(criterion.source_quote)) {
      throw new Error(`Source quote for ${criterion.id} is not present in the input`);
    }
  }

  return consume(output);
}

module.exports = { consumeValidatedOutput };
