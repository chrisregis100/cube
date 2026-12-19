---
name: perf
title: Performance
description: Measure a bottleneck, fix that bottleneck, and prove the result.
bucket: operations
branch: perf
phases:
  - measure
  - optimize
  - prove
---

No code changes before the measurement is approved. The optimize phase touches only the measured bottleneck. The prove phase repeats the same scenario and records before and after.
