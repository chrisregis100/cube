---
name: performance
title: Performance
description: Budgets for the bundle, the server response, and the queries on a hot path.
scope: core
---

- Set a budget before optimising: a route response time, a query count, or a bundle size.
- Measure the scenario. Do not rewrite a path on a hunch.
- Avoid N+1 queries. Batch or join when a screen loads a list.
- Ship the code a route needs. Do not import a heavy module into a shared layout.
- A performance change records the before and after with the same tool and the same scenario.
