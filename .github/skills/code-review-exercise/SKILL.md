---
name: code-review-exercise
description: Review source code for concrete correctness bugs and regressions, with file and line evidence. Use when asked to review a code change or a specified source file; do not use for general coding explanations or requests to implement a feature.
---

# Code review exercise

1. Establish the exact review scope and read the changed code and relevant
   callers or tests. Ask for the missing path or diff if the scope is unclear.
2. Trace the behavior and identify actionable correctness bugs or regressions.
   Do not execute untrusted code or make changes as part of the review.
3. Check each potential finding against the surrounding code. Discard issues
   that depend on unsupported assumptions or are merely stylistic.
4. Report each finding with severity, a short explanation, a concrete scenario,
   and a file and line reference. If none are found, say so and disclose any
   testing limitations. Follow [review criteria](references/criteria.md).
