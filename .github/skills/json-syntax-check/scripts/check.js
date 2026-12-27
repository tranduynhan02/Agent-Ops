const fs = require("node:fs");

if (process.argv.length !== 3) {
  console.error("Usage: node check.js <local-json-file>");
  process.exitCode = 2;
} else {
  let contents;
  try {
    contents = fs.readFileSync(process.argv[2], "utf8");
  } catch (error) {
    console.error(`Cannot read file: ${error.code || error.name}`);
    process.exitCode = 1;
  }
  if (contents !== undefined) {
    try {
      JSON.parse(contents);
      console.log("Valid JSON syntax");
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      console.error("Invalid JSON syntax");
      process.exitCode = 1;
    }
  }
}
