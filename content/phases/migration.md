---
name: migration
title: Migration
agents:
  - data
  - architect
artefact: migration.md
gate: true
---

Write the schema change, what happens to existing rows, the forward migration, and the rollback. Apply it only after this phase is approved. Prove the rollback on a disposable database or state why it cannot be rolled back.
