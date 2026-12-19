---
name: observability
title: Observability
description: Structured logs at boundaries, without secrets or excess personal data.
scope: core
---

- Log at the boundary: request accepted, request rejected, and the operation that failed.
- Use structured fields: event name, duration, outcome, and a stable id. Do not log secrets, tokens, or full personal records.
- An error log includes the typed error name and a message a responder can act on.
- Metrics or traces exist for the journey the service-level target cares about.
- An alert names the symptom and points at the runbook.
