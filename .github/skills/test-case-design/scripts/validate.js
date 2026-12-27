const fs = require("node:fs");

if (process.argv.length !== 3) {
  console.error("Usage: node validate.js <draft.json>");
  process.exitCode = 2;
} else {
  let cases;
  try {
    cases = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  } catch (error) {
    console.error(`Cannot parse draft: ${error.code || error.name}`);
    process.exitCode = 1;
  }
  if (cases !== undefined) {
    const errors = [];
    if (!Array.isArray(cases) || cases.length === 0) {
      errors.push("draft must be a non-empty array");
    } else {
      const ids = new Set();
      cases.forEach((item, index) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
          errors.push(`case ${index + 1}: must be an object`);
          return;
        }
        for (const field of ["id", "title", "input", "expected"]) {
          if (typeof item[field] !== "string" || !item[field].trim()) {
            errors.push(`case ${index + 1}: ${field} must be a non-empty string`);
          }
        }
        if (typeof item.id === "string" && item.id.trim()) {
          if (ids.has(item.id)) errors.push(`case ${index + 1}: duplicate id`);
          ids.add(item.id);
        }
      });
    }
    if (errors.length) {
      errors.forEach((error) => console.error(error));
      process.exitCode = 1;
    } else {
      console.log(`Valid test case draft: ${cases.length} cases`);
    }
  }
}
