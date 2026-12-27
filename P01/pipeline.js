const { callWithTemplate } = require("./template");
const { consumeValidatedOutput } = require("./validated-output");

async function callAndConsume(variables, { send, log, consume }) {
  if (typeof consume !== "function") throw new TypeError("Expected a consumer function");
  const raw = await callWithTemplate(variables, send, log);
  return consumeValidatedOutput(raw, variables.REQUIREMENT_TEXT, consume);
}

module.exports = { callAndConsume };
