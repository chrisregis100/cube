---
name: scaffold
title: Scaffold
agents:
  - architect
  - devops
artefact: scaffold.md
gate: true
---

Create the project skeleton from the approved architecture. Include the strict TypeScript baseline, the package manager from `cube.config.json`, lint, format, test, and a CI workflow that runs typecheck, lint, test, and build. Do not add a service the architecture did not ask for.
