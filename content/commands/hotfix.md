---
name: hotfix
title: Hotfix
description: Ship an urgent production fix from its own branch, then write a short postmortem.
bucket: feature
branch: hotfix
phases:
  - reproduce
  - fix
  - test
  - pr
  - postmortem
---

Keep the change smaller than a normal fix. The branch is `hotfix/<id>-<slug>`. The postmortem is still required after the pull request is approved. Do not skip the failing test.
