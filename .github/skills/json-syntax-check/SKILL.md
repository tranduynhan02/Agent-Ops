---
name: json-syntax-check
description: Check whether a specified local JSON file is syntactically valid using the bundled read-only script. Use when asked to validate JSON syntax in an existing file; do not use for schema validation, editing JSON, or checking remote URLs.
metadata:
  version: "0.1.0"
---

# JSON syntax check

1. Obtain the exact local file path from the user; ask if it is missing.
2. From the repository root, run the fixed script with the path as one argument:
   `node .github/skills/json-syntax-check/scripts/check.js <path>`.
3. Report the script's exit status and message. A successful parse does not
   establish schema or business-rule validity. Do not repair or overwrite files.
4. On failure, report the error. Retry at most twice only if the user supplies
   a changed path or corrected file; never retry the identical input in a loop.

The script requires Node.js and read access to the named file. It does not need
network or write access, but actual permissions are controlled by the host.
