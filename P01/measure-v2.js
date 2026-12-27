const examples = require("./examples.json");
const results = require("./measured-v2.json");
const { consumeValidatedOutput } = require("./validated-output");

if (results.length !== examples.length) throw new Error("Result count does not match the test set");
let matching = 0;
let abstentions = 0;
for (const [index, result] of results.entries()) {
  const example = examples[index];
  if (result.id !== example.id) throw new Error(`Unexpected case ID at index ${index}`);
  consumeValidatedOutput(JSON.stringify(result.output), example.input, output => {
    const quotes = output.criteria.map(item => item.source_quote);
    const referenceQuotes = example.output.criteria.map(item => item.source_quote);
    if (JSON.stringify(quotes) === JSON.stringify(referenceQuotes)) matching++;
    if (quotes.length === 0) abstentions++;
    console.log(`${result.id}: reference quotes match=${JSON.stringify(quotes) === JSON.stringify(referenceQuotes)}, empty=${quotes.length === 0}`);
  });
}
console.log(`Quote-exact accuracy: ${matching}/${results.length} (${matching / results.length * 100}%)`);
console.log(`Empty-result rate: ${abstentions}/${results.length} (${abstentions / results.length * 100}%)`);
