---
name: security
title: Security
description: OWASP-minded handling of input, access, secrets, and data.
scope: core
---

- Authorize on the server for every operation that reads or changes someone else's data.
- Do not trust a client-supplied owner, role, or price.
- Parameterized queries only. Do not concatenate input into SQL, a shell command, or HTML.
- Secrets live in the environment or a secret store. Do not log them and do not put them in the client bundle.
- Dependencies are pinned by the lockfile. Review an upgrade that touches auth, parsing, or the framework.
- Return the least data the caller needs. Do not leak stack traces or internal ids in user-facing errors.
