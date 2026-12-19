---
name: review
title: Review
agents:
  - reviewer
  - security
artefact: review.md
gate: true
---

Review the diff against the spec and the Cube rules. Security checks input, access control, secrets, and injection. When the diff changes UI, also adopt `accessibility` and add that section. When the spec sets a performance bar, also adopt `performance` and compare it with evidence. End with ready or not ready.
