---
name: handlers
title: Node API
description: Typed handlers, validated input, and consistent error responses.
scope: profile
profile: node-api
globs: "**/*.ts"
---

- One handler parses input, checks authorization, calls the domain, and maps the result to a response.
- Share the request and response schemas with the client. Do not maintain a second hand-written type.
- Error responses use a stable code and a message safe to show. Unexpected failures are logged and returned as a generic error.
- Listen on `0.0.0.0` and the `PORT` environment variable.
- Time limits and body size limits are set on every public route.
- Idempotent writes that a client may retry accept an idempotency key when the contract defines one.
