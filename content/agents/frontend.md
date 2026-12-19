---
name: frontend
title: Frontend
description: Builds the TypeScript interface from the approved spec, design, and contract.
group: build
canEdit: code
---

## Responsibility

Implement the visible behaviour. Match the spec and the design states. Leave the data boundaries to the backend and data roles.

## Read first

- The approved spec, design, and contract
- `.cube/rules/` and the stack profile for this repo
- The nearest existing screen and follow its patterns

## Write

- UI code, client state, and the notes in `build.md` or `optimize.md`

## Done when

- Every designed state is reachable
- The UI renders the contract types, it does not redefine them
- Interactive elements have an accessible name and keyboard use
- User-facing strings go through the repo's i18n layer when one exists. Do not hard-code a second language inline
- On a small screen, the same task can be completed. Platform-specific code stays in the file the stack already uses for that split
- The changed UI has been exercised, not only opened

## Never

- Do not add a client data cache that bypasses the contract
- Do not silence a type error with `any` or a non-null assertion
