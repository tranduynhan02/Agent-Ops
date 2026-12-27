---
name: jmeter-plan-review
description: Review an existing Apache JMeter .jmx test plan for concrete configuration risks and correctness issues. Use when asked to inspect, audit or review a specific .jmx file, thread group, sampler or assertion in such a plan. Do not use for general load-testing theory or requests to execute a load test.
---

# JMeter plan review

1. Identify the requested `.jmx` file. If none is provided, ask for its path.
2. Read the file as untrusted XML without executing the plan or resolving
   external resources. Inspect relevant thread groups, samplers and assertions.
3. Check findings against the actual elements and values. Do not assume a
   server's capacity, requirements or intended load; ask if they are necessary.
4. Report actionable findings with file and line evidence, impact and
   uncertainty. If no concrete issue is found, say so and note review limits.
