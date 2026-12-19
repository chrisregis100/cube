---
name: test
title: Test
agents:
  - tester
artefact: test-plan.md
gate: true
---

Map every acceptance criterion to a test. Add the missing tests, then run typecheck, lint, unit tests, and the end-to-end checks this repo has. Record the commands and the results. A failing check stays listed. Do not weaken a test to get a pass.
