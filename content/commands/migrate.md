---
name: migrate
title: Migrate
description: Change the schema with a forward migration and a tested rollback.
bucket: feature
branch: feat
phases:
  - plan
  - migration
  - test
  - review
  - pr
---

Touch only the schema, the data access that must change with it, and the tests. Prove the rollback before opening the pull request. Security review pays attention to data exposure and destructive steps.
