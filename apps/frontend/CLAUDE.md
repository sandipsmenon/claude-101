# Frontend: React dashboard

Applies to `apps/frontend/`. Code-level conventions are in `.claude/rules/frontend.md`.

## Layers

Dependencies point downwards only:

```text
pages/       One component per route. Compose components, own page-level state.
components/  Reusable UI, and panels that connect one hook to UI.
hooks/       One TanStack Query hook per resource. Query keys live in queryKeys.ts.
services/    API functions. apiClient.ts is the only file that calls fetch.
types/       Re-exports from @playbook/api-contracts, plus frontend-only types.
utils/       Pure functions.
```

## Components

- Function components with named exports, one main component per file.
- Compose the existing primitives before creating new ones: `Panel`, `QueryState`, `DataTable`,
  `StatusBadge`, `Button`, `PageHeading`.
- Presentational components take data through props. Only pages, panels, and the layout call hooks
  that fetch.

## State management

- Server data lives in TanStack Query. Never copy it into `useState`.
- UI state lives in the closest component that needs it. There is no global store. Adding one needs
  an ADR.
- Values that can be computed from props or state are computed during render.

## API access

- Add a function to `services/`, wrap it in a hook in `hooks/`, and use the hook in a component.
  ESLint rejects `fetch` elsewhere.
- Response types come from the contract. If a type is missing, the backend schema is missing: do not
  write the type by hand.
- Always render through `QueryState`, so that loading, error, and success look the same everywhere.
- The backend address comes from `VITE_API_BASE_URL`. Everything prefixed `VITE_` is public.

## Styling

- Tailwind utilities with the theme tokens in `src/index.css`: `canvas`, `surface`, `raised`, `line`,
  `ink`, `muted`, `accent`, `ok`, `bad`. Do not use raw colors or default palette classes such as
  `text-gray-400`.
- Add a token only when no existing one has the right meaning.
- Check layouts at 390 px and 1280 px wide.

## Accessibility

- Use the semantic element before any ARIA attribute.
- Every control works by keyboard and has a visible label or an accessible name.
- Color never carries meaning alone. `StatusBadge` always shows text.

## Tests

- Vitest and React Testing Library, under `src/tests/`, mirroring the `src/` layout.
- `mockApi` and `renderWithProviders` in `src/tests/testUtils.tsx` cover the network and providers.
  Mock at the network, not at hooks or services.

## File names

| Kind      | Pattern               | Example                |
| --------- | --------------------- | ---------------------- |
| Component | `PascalCase.tsx`      | `StatusBadge.tsx`      |
| Page      | `PascalCasePage.tsx`  | `ProjectsPage.tsx`     |
| Hook      | `useThing.ts`         | `useItems.ts`          |
| Service   | `thingService.ts`     | `dashboardService.ts`  |
| Test      | `<source>.test.ts(x)` | `StatusBadge.test.tsx` |

## Commands

`make frontend`, `make test-frontend`, and `npm run lint:frontend` from the root. To run one test
file: `npm run test --workspace @playbook/frontend -- StatusBadge`.
