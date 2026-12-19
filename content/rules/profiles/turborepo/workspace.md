---
name: workspace
title: Turborepo
description: Isolated packages, a shared TypeScript config, and tasks that respect the dependency graph.
scope: profile
profile: turborepo
globs: "**/*.{json,ts,tsx}"
---

- Applications live in `apps/`. Shared code lives in `packages/`. A package does not import from an app.
- One `tsconfig` base is extended by each package. Strict flags are set in the base, not copied and drifted.
- Dependencies are declared in the package that imports them. Do not rely on a hoisted package you did not declare.
- `turbo.json` tasks declare inputs and outputs. `build` depends on `^build`.
- A package's public API is its `exports` field. Deep imports of another package's source are not allowed.
- Environment variables used by a task are listed in that task's `env` or `passThroughEnv`.
