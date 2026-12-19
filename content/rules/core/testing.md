---
name: testing
title: Testing
description: Vitest for unit and integration tests, Playwright for end-to-end tests, and a coverage floor.
scope: core
---

- Vitest covers units and integration. Test behaviour at a boundary, not private helpers.
- Playwright covers one end-to-end path per user journey that the spec marks as critical.
- Every acceptance criterion maps to a test. A bug fix adds a regression test that failed before the fix.
- Keep a coverage floor and do not lower it to land a change. Cover the branches the spec names, not every line for its own sake.
- Tests set up their own data and clean it. They do not depend on run order.
- A test name reads as the behaviour: "rejects a request without a session".
