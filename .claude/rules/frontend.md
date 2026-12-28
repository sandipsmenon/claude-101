---
description: Code-level conventions for the React frontend
paths:
  - 'apps/frontend/src/**/*.tsx'
  - 'apps/frontend/src/**/*.ts'
---

# React and TypeScript conventions

## TypeScript

- Do not use `any` or the non-null `!`. Accept `unknown` and narrow it.
- Use `interface` for props and object shapes, and `type` for unions and aliases.
- Name props `<Component>Props`. Do not use `React.FC`.
- Use `import type` for types. ESLint enforces it.
- Prefer a `Record` keyed by a union over a chain of conditions, as in `StatusBadge.tsx`.

## Hooks

- Call hooks at the top level. Obey the exhaustive-deps rule rather than disabling it.
- Use `useEffect` only to synchronize with something outside React. Do not use it to derive state or
  to fetch.
- Add `useMemo` or `useCallback` only for a measured problem or a required stable identity.
- Take query keys from `queryKeys`, and pass TanStack Query's `signal` to the service function.

## JSX

- Give list items a stable key from the data, never the array index.
- Use `Button` rather than a bare `<button>`, and `Link` or `NavLink` for navigation.
- Use `role="status"` for progress and `role="alert"` for errors. `QueryState` does both.
- Write interface text in sentence case. An error says what happened and what to do next.
