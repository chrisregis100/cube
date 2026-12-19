---
name: structure
title: Structure
description: Feature folders, named exports, and a one-way dependency direction.
scope: core
---

- Group code by feature. A feature owns its UI, server handlers, and tests.
- Shared code is what at least two features import. Do not create a shared folder in advance.
- Dependencies point inward: UI and handlers depend on the feature's domain, and the domain does not import UI, the database client, or a framework.
- Do not introduce a circular import. Extract the shared type to the module both sides may import.
- A file exports the functions a caller needs. Internal helpers stay unexported.
- Names describe the role: `isLoading`, `hasError`, `handleSubmit`.
