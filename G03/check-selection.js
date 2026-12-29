const { isDeepStrictEqual } = require("node:util");
const cases = require("./selection-cases.json");
const output = require("./selection-output.json");

if (cases.length !== output.length || new Set(output.map((item) => item.id)).size !== cases.length) {
  throw new Error("Missing or duplicate output IDs");
}

let toolCorrect = 0;
let argumentsCorrect = 0;
let bothCorrect = 0;
for (const item of cases) {
  const actual = output.find((entry) => entry.id === item.id);
  if (!actual) throw new Error(`Missing output for ${item.id}`);
  const toolMatches = actual.tool === item.expected_tool;
  const argumentsMatch = isDeepStrictEqual(actual.arguments, item.expected_arguments);
  if (toolMatches) toolCorrect++;
  if (argumentsMatch) argumentsCorrect++;
  if (toolMatches && argumentsMatch) bothCorrect++;
  if (!toolMatches || !argumentsMatch) console.log(`Mismatch: ${item.id}`);
}
console.log(JSON.stringify({ cases: cases.length, toolCorrect, argumentsCorrect, bothCorrect }, null, 2));
