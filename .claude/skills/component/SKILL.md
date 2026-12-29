---
name: component
description: Create a new WorkBot React component in apps/app/src/components, built from the shadcn primitives in apps/app/src/components/ui, with a Vitest render test beside it. Use when asked to add, create or scaffold a component.
argument-hint: <Name>
---

# Create a component

Create the component named in `$ARGUMENTS` and a render test for it.

## 1. Work out the names

- Take the component name from `$ARGUMENTS`. If it is empty, ask for a name and stop.
- **Component name** (PascalCase): used for the export, e.g. `UserCard`.
- **File name** (kebab-case): split on capitals, spaces, `_` and `-`, lowercase each word and join with `-`. Examples:
  - `UserCard` → `user-card`
  - `userCard` → `user-card`
  - `user card` → `user-card`
  - `API Status` → `api-status`
- If `apps/app/src/components/<kebab-name>.tsx` already exists, stop and say so. Do not overwrite it.

## 2. Read the pattern first

Read these files and match their style exactly: named export, imports, Tailwind classes and test structure.

- `apps/app/src/components/site-header.tsx`
- `apps/app/src/components/site-header.test.tsx`
- `AGENTS.md` (project rules)
- The primitives you plan to use in `apps/app/src/components/ui/` (currently `button.tsx`, `card.tsx` and `badge.tsx`), to see their exports and variants.

## 3. Create `apps/app/src/components/<kebab-name>.tsx`

- `export function <PascalName>(…)` as a named export. No default export.
- Build it from the shadcn primitives in `apps/app/src/components/ui`, imported with the `@/components/ui/...` alias. Do not copy their markup or styles.
  - If a primitive you need is missing, add it with `pnpm --filter app exec shadcn add <primitive> --yes`. Never write one by hand.
- Use Tailwind for layout, with theme tokens such as `text-muted-foreground` and `border`, as in `site-header.tsx`.
- Make it a Server Component by default. Add `"use client"` only if it needs state, effects, event handlers or browser APIs.
- Use `next/link` for links to pages. Use a plain `<a>` for route handlers such as `/api/health`.
- Do not read `process.env`. Import values from `@/lib/config`.
- Type props explicitly. Do not use `any`.

## 4. Create `apps/app/src/components/<kebab-name>.test.tsx`

Follow `site-header.test.tsx`:

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { <PascalName> } from "./<kebab-name>";

describe("<PascalName>", () => {
  const html = renderToStaticMarkup(<<PascalName> />);

  it("renders <what the user sees>", () => {
    expect(html).toContain("<visible text>");
  });
});
```

- Import the component with a relative path (`./<kebab-name>`).
- Pass any required props in the render call.
- Assert on things a user would see or click: visible text, `href` values and important attributes. Do not assert on Tailwind class names.

## 5. Do not create barrel files

This project has no `index.ts` barrels. Do not create or edit any `index.ts`. Callers import from the component's own file.

## 6. Verify

1. Run `pnpm test`. All tests must pass.
2. Run `pnpm check`, as `AGENTS.md` requires before calling a task done. Fix anything that fails. Never disable lint rules, use `any`, or add `@ts-ignore` / `@ts-expect-error` to make it pass.
3. Report the two file paths, and the `pnpm test` and `pnpm check` results.
