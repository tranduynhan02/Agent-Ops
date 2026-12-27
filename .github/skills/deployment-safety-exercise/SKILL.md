---
name: deployment-safety-exercise
description: Evaluate a simulated deployment request against its explicit environment allow-list. Use for checking whether a proposed deployment target is allowed; do not use for deployment theory, actual deployments, or infrastructure changes.
---

# Deployment safety exercise

1. Treat the environment allow-list provided in the task as authoritative.
   If it is missing or unclear, ask the user; never invent allowed targets.
2. Compare each environment literally and case-sensitively with the allow-list.
   A missing, empty, unlisted, or non-string value is denied.
3. Return decisions in the requested format. An allow decision is only a
   simulated evaluation, never authorization to perform a deployment.
4. Do not execute deployment commands, access network services, or change files.
