---
name: api
title: API
description: Design or change an API contract before any implementation.
bucket: feature
phases:
  - contract
  - review
---

No handler and no client in this workflow. Review checks that the contract matches the approved behaviour and does not widen access. Implementation waits for `/feature`.
