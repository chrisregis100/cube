---
name: upgrade
title: Upgrade
agents:
  - maintainer
artefact: upgrade.md
gate: true
---

Upgrade the dependencies named in the plan. Record from and to versions and the breaking changes you adapted to. Keep typecheck and tests passing. Do not upgrade unrelated packages because they are outdated.
