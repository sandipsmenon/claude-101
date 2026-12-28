---
name: create-python-api
description: Create a new API resource in the FastAPI backend, with its schema, service, dependency, router, and tests. Use when the user asks for an API for something the backend does not cover yet. For another endpoint on an existing resource, use add-api-endpoint.
argument-hint: '<resource> <what it returns>'
---

# Create a Python API resource

## Purpose

Add a complete vertical slice for one new resource: schema, service, dependency, router, and tests.

## When to use

- The backend has no file for the resource in `app/api/routes/`.

Use `add-api-endpoint` when the router already exists.

## Prerequisites

- The resource name in the plural, for example `deployments`.
- The response fields and their types. If the user gave none, propose a shape and confirm it, because
  the contract is expensive to change later.
- Example records for the deterministic stub data.

Request: $ARGUMENTS

## Steps

All paths are relative to `apps/backend/`. Read the `items` slice first and mirror it.

1. **Schema.** Create `app/schemas/<resource>.py` from
   [templates/schema.py.template](templates/schema.py.template).
2. **Service.** Create `app/services/<resource>_service.py` from
   [templates/service.py.template](templates/service.py.template). Keep the stub data in an immutable
   module-level tuple.
3. **Dependency.** Add `get_<resource>_service` and `<Resource>ServiceDep` to `app/api/dependencies.py`.
4. **Router.** Create `app/api/routes/<resource>.py` from
   [templates/route.py.template](templates/route.py.template).
5. **Register** the router in `app/api/router.py`. Without this step the endpoint returns 404.
6. **Tests.** Add `tests/test_<resource>.py` with the exact JSON response. Add service and schema cases
   to `app/tests/`.
7. **Contract.** From the repository root, run `make contracts`. Then export friendly type names from
   `packages/api-contracts/src/index.ts`.

## Repository conventions

`apps/backend/CLAUDE.md` and `.claude/rules/backend.md` apply. The mistakes to watch for here:

- logic in the route handler
- constructing a service anywhere but `dependencies.py`
- a handler name that another route already uses, because names become operation IDs
- random or time-dependent stub data

## Validation

```bash
make test-backend
npm run lint:backend
npm run lint:frontend
```

The last command proves that the regenerated types still compile. Then run `make format`.

## Expected output

- three new modules, one new HTTP test file, and edits to `dependencies.py` and `router.py`
- a regenerated contract in `packages/api-contracts/`
- a summary with the path, an example response, and the status codes

## Example

```text
/create-python-api deployments returns id, project name, environment, and status
```

Adds `GET /api/v1/deployments`, which returns `{"deployments": [...], "total": 2}`.
