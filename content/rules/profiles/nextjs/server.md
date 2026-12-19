---
name: server
title: Next.js App Router
description: Server Components first, minimal client components, and server-side data access.
scope: profile
profile: nextjs
globs: "**/*.{ts,tsx}"
---

- Use the App Router. A component is a Server Component unless it needs state, effects, or a browser API.
- Keep `'use client'` on the smallest component that needs it. Do not mark a layout or a page as a client component to share one hook.
- Fetch and authorize on the server. Do not expose a secret or a privileged query to the client.
- Validate input in Route Handlers and Server Actions with Zod.
- Mutations check `Sec-Fetch-Site` and refuse a state-changing request whose value is neither `same-origin` nor `none`. A missing header is allowed. Do not compare `Origin` with `Host`.
- Use `next/image` with a declared size, or the repo's existing image component. Prefer a modern format.
- Bind a custom server to `0.0.0.0` and the port from the environment when the app is deployed that way.
