---
name: fix
title: Fix
description: Reproduce a bug, fix the cause, add a regression test, and open a pull request.
bucket: feature
branch: fix
phases:
  - reproduce
  - plan
  - fix
  - test
  - review
  - pr
---

The reproduce phase lands a failing test and names the cause. The fix phase changes only what that cause requires. The branch is `fix/<id>-<slug>`.
