---
name: init
title: Init
description: Scaffold a TypeScript application from the approved architecture, with tooling and CI.
bucket: workflow
branch: chore
phases:
  - plan
  - architecture
  - scaffold
  - verify
---

Use the approved architecture when `docs/architecture/architecture.md` already exists. The architecture phase then only fills gaps. The scaffold follows `cube.config.json` for the package manager and the selected profiles. CI runs typecheck, lint, test, and build.
