export function completionGate({ readSucceeded, verificationPassed, pendingApproval }) {
  if ([readSucceeded, verificationPassed, pendingApproval].some((value) => typeof value !== "boolean")) {
    throw new Error("Completion gate requires three boolean checks.");
  }
  if (!readSucceeded) return { complete: false, reason: "Read evidence before completing." };
  if (!verificationPassed) return { complete: false, reason: "Deterministic verification must pass." };
  if (pendingApproval) return { complete: false, reason: "Human approval is pending." };
  return { complete: true, reason: "All demo checks passed." };
}
