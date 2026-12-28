# API contracts

The agreement between the backend and its clients, generated from the FastAPI application.

| File              | Source                                                |
| ----------------- | ----------------------------------------------------- |
| `openapi.json`    | Exported by `apps/backend/scripts/export_openapi.py`  |
| `src/schema.d.ts` | Generated from `openapi.json` by `openapi-typescript` |
| `src/index.ts`    | Written by hand: short names for the generated types  |

```ts
import type { Item, ItemsResponse } from '@playbook/api-contracts';
```

## Change the contract

Edit the Pydantic schemas in `apps/backend/app/schemas/`, then run this from the repository root:

```bash
make contracts
```

Commit the generated files with the backend change. A backend test fails if `openapi.json` is out of date,
and the frontend workflow fails if `schema.d.ts` is.
