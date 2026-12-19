---
name: feature
title: Feature
description: Plan, specify, design, build, test, review, and open a pull request for one feature.
bucket: feature
branch: feat
phases:
  - plan
  - spec
  - design
  - build
  - test
  - review
  - pr
---

Build exactly one backlog item. The spec phase includes the API contract when the feature changes an API. The build phase creates `feat/<id>-<slug>` before editing code and uses conventional commits. The test phase maps every Given/When/Then criterion to a test. The review phase adds accessibility when the UI changes. Open the pull request only after review is approved.
