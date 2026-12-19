---
name: refactor
title: Refactor
description: Restructure code without changing behaviour, and keep the tests passing.
bucket: feature
branch: refactor
phases:
  - plan
  - design
  - build
  - test
  - review
  - pr
---

Behaviour stays the same. If a test must change, the plan explains why the assertion was coupled to structure. Do not mix a refactor with a feature or a bug fix.
