---
name: release-check
title: Release check
agents:
  - devops
  - tester
artefact: release-check.md
gate: true
---

Confirm the version, the changelog source, the CI status, and the migration state. Run the release checks the repo already has. Do not tag or publish until this phase is approved.
