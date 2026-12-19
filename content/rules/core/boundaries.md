---
name: boundaries
title: Boundaries
description: Validate external input with Zod, return typed errors, and return early.
scope: core
---

- Parse every value that crosses a boundary: HTTP, queue, file, environment, and third-party JSON. Use Zod. Infer the TypeScript type from the schema.
- Do not pass raw input into domain code.
- Failures are typed values or typed errors. Do not throw a bare string.
- Handle the error at the boundary that can tell the caller something useful. Do not catch an error and ignore it.
- Return early for invalid state. Keep the successful path at the bottom of the function.
- Environment variables are read in one module, validated, and passed in. The rest of the code does not call `process.env`.
