---
name: reproduce
title: Reproduce
agents:
  - debugger
artefact: repro.md
gate: true
---

Reproduce the failure and add one test that fails for that reason. Name the root cause at the function or boundary where the behaviour goes wrong. Do not change production code in this phase.
