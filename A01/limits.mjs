export function createLimits({ maxSteps = 15, maxTokens = 8000, maxMs = 60000 } = {}) {
  if (!Number.isInteger(maxSteps) || maxSteps < 1 || maxSteps > 15 ||
      !Number.isInteger(maxTokens) || maxTokens < 1 || maxTokens > 8000 ||
      !Number.isInteger(maxMs) || maxMs < 1 || maxMs > 60000) {
    throw new Error("Limits must be positive integers within the agreed maximums.");
  }
  let lastCall = null;
  let repeats = 0;
  let tokens = 0;
  return {
    maxSteps,
    maxTokens,
    maxMs,
    observeUsage(input, output) {
      if (!Number.isInteger(input) || input < 0 || !Number.isInteger(output) || output < 0) {
        return "usage_unavailable";
      }
      tokens += input + output;
      return tokens >= maxTokens ? "token_limit" : null;
    },
    get tokens() { return tokens; },
    beforeTool(name, args) {
      const signature = JSON.stringify([name, args]);
      repeats = signature === lastCall ? repeats + 1 : 1;
      lastCall = signature;
      return repeats >= 3 ? "no_progress" : null;
    }
  };
}
