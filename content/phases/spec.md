---
name: spec
title: Spec
agents:
  - specifier
  - designer
  - api-designer
artefact: spec.md
gate: true
---

Write the behaviour a user or client can observe. Acceptance criteria use Given/When/Then. When the work has a screen, the designer adds each state: loading, empty, error, and success, plus keyboard behaviour. When there is no interface, say so and skip visual states. When the work changes an API, the api-designer adds the contract section here and writes `api-contract.md` from `.cube/templates/api-contract.md` beside the spec. When it does not, write "No API change" and the reason.
