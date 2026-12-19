---
name: upgrade
title: Upgrade
description: Upgrade dependencies or a framework and keep the tests passing.
bucket: feature
branch: chore
phases:
  - plan
  - upgrade
  - test
  - review
  - pr
---

Upgrade only what the plan names. Adapt the code to breaking changes. Review looks for behaviour changes that the changelog did not make obvious.
