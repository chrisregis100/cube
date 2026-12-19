---
name: test
title: Test
description: Write or extend tests for behaviour that already exists.
bucket: feature
phases:
  - plan
  - test
  - review
---

Do not change production code except to make a seam the plan already approved. Every new test names the behaviour it locks in. Review checks that the tests would fail if the behaviour broke.
