# Architecture overview

How the applications are built, how a request travels through them, and where to make a change.

## The system

```text
Browser
  │  http://localhost:5173
  ▼
apps/frontend ── fetch ──► apps/backend
React, Vite      JSON      FastAPI, port 8000
  ▲                            │
  │ types                      │ make contracts
  └── packages/api-contracts ◄─┘
```

The applications communicate over HTTP and share no code. The only link at build time is the generated
contract. The backend has no database: services return deterministic stub data.

## One request, end to end

The Projects table on the overview page shows every layer:

1. `apps/frontend/src/components/ItemsPanel.tsx` calls the `useItems` hook.
2. `src/hooks/useItems.ts` runs a TanStack Query with the key from `queryKeys.ts`.
3. `src/services/dashboardService.ts` calls `apiGet` with the path `/api/v1/items`.
4. `src/services/apiClient.ts` adds the base URL, calls `fetch`, and turns failures into `ApiError`.
5. `apps/backend/app/main.py` applies CORS and passes the request to the `/api/v1` router.
6. `app/api/routes/items.py` receives an `ItemsService` from `app/api/dependencies.py`.
7. `app/services/items_service.py` returns an `ItemsResponse`, which FastAPI validates and serializes.
8. Back in the browser, `QueryState` renders the loading, error, or success state.

## Frontend layers

| Layer         | Responsibility                          | May use                  |
| ------------- | --------------------------------------- | ------------------------ |
| `pages/`      | One per route; composition              | Components, hooks        |
| `components/` | Interface, and panels that connect data | Components, hooks, utils |
| `hooks/`      | Server state through TanStack Query     | Services                 |
| `services/`   | HTTP and error translation              | Types                    |
| `types/`      | Contract types                          | `packages/api-contracts` |

ESLint enforces the most important boundary: `fetch` is an error outside `services/`.

## Backend layers

| Layer       | Responsibility                     | May use           |
| ----------- | ---------------------------------- | ----------------- |
| `api/`      | HTTP: routes, status codes, wiring | Services, schemas |
| `services/` | Business logic                     | Schemas, core     |
| `schemas/`  | Shapes and validation              | Nothing           |
| `core/`     | Settings and logging               | Nothing           |

`create_app` in `app/main.py` accepts settings, so tests build an application that does not depend on the
developer's `.env` file.

## The contract

The backend owns the API. The flow has one direction:

```text
Pydantic schemas ──► openapi.json ──► schema.d.ts ──► frontend code
```

`make contracts` runs the first two steps. If a field changes, the frontend stops compiling exactly where
the field is used. Two checks prevent a stale contract:

- `apps/backend/tests/test_contract.py` compares `openapi.json` with the running application.
- `npm run contracts:check` compares `schema.d.ts` with `openapi.json`.

The types describe what the backend promises. The frontend does not validate responses at runtime. That is
acceptable while both are deployed from this repository. A third-party API would need runtime validation.

## Configuration

| Variable               | Read by                                   | Notes                                                      |
| ---------------------- | ----------------------------------------- | ---------------------------------------------------------- |
| `VITE_API_BASE_URL`    | `apps/frontend/src/services/apiClient.ts` | Fixed at build time and always public                      |
| `BACKEND_CORS_ORIGINS` | `apps/backend/app/core/config.py`         | JSON list; empty by default, so no other origin is allowed |
| `BACKEND_LOG_LEVEL`    | `apps/backend/app/core/config.py`         | `INFO` by default                                          |

Local development uses one `.env` file at the repository root, created from `.env.example`.

## Decisions

The reasons are recorded in the [architecture decision records](../adr/README.md).
