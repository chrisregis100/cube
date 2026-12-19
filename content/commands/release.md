---
name: release
title: Release
description: Check the release, write the notes, then tag and publish.
bucket: operations
phases:
  - release-check
  - release-notes
---

Do not tag until the release check is approved. Notes say what changed and what a user must do. Use the repo's release command when it has one.
