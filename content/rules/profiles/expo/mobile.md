---
name: mobile
title: Expo
description: Shared TypeScript behaviour, platform-specific UI, and localized strings.
scope: profile
profile: expo
globs: "**/*.{ts,tsx}"
---

- Share domain types and pure logic between platforms. Keep platform UI in the `.native.tsx` or platform file the repo already uses.
- Navigation goes through the app's navigation layer. Do not invent a second router for one screen.
- User-facing strings live in the i18n catalog (i18next or the catalog this repo uses). Format dates, numbers, and currencies for the active locale.
- Touch targets stay large enough to hit. The same task works with a screen reader.
- Do not import a Node-only module into a component that runs on device.
- Images declare a size and use a format the app already optimizes.
