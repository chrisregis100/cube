---
name: status
title: Status
agents:
  - orchestrator
artefact: status-report.md
path: docs/workflows/status-report.md
gate: true
---

Read every `status.md` under `docs/`. List each workflow, the last finished phase, the next phase, and whether it is waiting for approval. Do not continue those workflows from here. Tell the user which command resumes each one.
