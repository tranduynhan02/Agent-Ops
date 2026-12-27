---
name: test-case-design
description: Design and validate structured test cases from a provided requirement. Use when asked to create or revise test cases for a specific requirement; do not use for general testing theory or executing production tests.
---

# Test-case design

1. Read the requirement and identify explicit behavior, constraints and
   missing information. Ask rather than invent requirements or expected values.
2. Draft test cases for the normal, boundary and invalid situations supported
   by the requirement. Use a JSON array with non-empty string fields `id`,
   `title`, `input` and `expected`; make IDs unique.
3. Validate the draft with the fixed script:
   `node .github/skills/test-case-design/scripts/validate.js <draft.json>`.
   If a draft is provided, validate it before making corrections.
4. If validation fails, use the exact errors to fix the draft and run the
   validator again. Make at most two fix-and-revalidate rounds. If it still
   fails, stop and report errors and remaining limitations; do not claim success.
5. Report the cases, validator results and any coverage gaps. Schema validation
   does not establish that the expected behavior is correct.
