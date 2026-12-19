---
name: typescript
title: TypeScript
description: Strict TypeScript. No any, no non-null assertions, and no unchecked indexed access.
scope: core
---

- Enable `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, and `noFallthroughCasesInSwitch`.
- Do not use `any`. Use `unknown` and narrow it.
- Do not use a non-null assertion (`!`) or a type assertion to silence the compiler. Change the type or handle the missing case.
- Prefer `interface` for object shapes. Use a union of string literals instead of an enum.
- Export named functions and types. Avoid default exports.
- Model absence explicitly. With `exactOptionalPropertyTypes`, omit a property rather than setting it to `undefined` unless the type allows `undefined`.
- Check a value before using an index. `array[0]` is `T | undefined` under `noUncheckedIndexedAccess`.
