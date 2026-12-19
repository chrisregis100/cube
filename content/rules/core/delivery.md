---
name: delivery
title: Delivery
description: Conventional commits, small pull requests, and CI that typechecks, lints, tests, and builds.
scope: core
---

- Commits use Conventional Commits: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.
- A pull request does one thing. Link the spec and the test results in the body.
- CI runs typecheck, lint, test, and build on every pull request.
- ESLint is type-checked. Prettier formats. Do not argue about style in review.
- Secrets and local environment files stay out of git. CI reads them from the environment.
- Do not force-push a shared branch. Do not commit generated build output.
