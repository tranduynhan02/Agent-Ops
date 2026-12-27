const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const template = fs.readFileSync(path.join(__dirname, "prompt-v2.txt"), "utf8");
const templateId = "acceptance-criteria";
const version = "2";
const hash = crypto.createHash("sha256").update(template, "utf8").digest("hex");
const placeholders = template.match(/\{\{[^{}]+\}\}/g) || [];
if (placeholders.length !== 1 || placeholders[0] !== "{{REQUIREMENT_TEXT}}") {
  throw new Error("Template must contain exactly one REQUIREMENT_TEXT placeholder");
}

function render(variables) {
  if (!variables || typeof variables !== "object" || Array.isArray(variables) ||
      Object.keys(variables).length !== 1 || !Object.hasOwn(variables, "REQUIREMENT_TEXT") ||
      typeof variables.REQUIREMENT_TEXT !== "string") {
    throw new TypeError("REQUIREMENT_TEXT is the only required string variable");
  }
  const escaped = variables.REQUIREMENT_TEXT.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;"
  })[character]);
  return template.replace("{{REQUIREMENT_TEXT}}", () => escaped);
}

async function callWithTemplate(variables, send, log) {
  if (typeof send !== "function" || typeof log !== "function") {
    throw new TypeError("Expected send and log functions");
  }
  const prompt = render(variables);
  await log({ templateId, version, hash });
  return send(prompt);
}

module.exports = { render, callWithTemplate };
