---
name: add-api-endpoint
description: Add an endpoint to an existing backend resource and, when the UI needs it, connect it to the frontend through the generated contract. Use for requests such as "add GET /items/{id}". For a resource that does not exist yet, use create-python-api.
argument-hint: '<METHOD> <path> <behaviour>'
---

# Add an API endpoint

## Purpose

Extend an existing resource with one endpoint, and carry the change safely across the contract to the
frontend.

## When to use

- `app/api/routes/<resource>.py` exists and needs another operation.
- A page needs data that an existing resource should provide.

## Prerequisites

- The method, path, parameters, response, and error cases.
- Whether the frontend will use the endpoint in this task.

Request: $ARGUMENTS

## Steps

Backend, in `apps/backend/`:

1. **Check compatibility.** Adding is safe in `/api/v1`. If the request renames or removes something,
   stop and discuss `/api/v2`.
2. **Schema.** Reuse a model from `app/schemas/<resource>.py` if it fits. Otherwise add one.
3. **Service.** Add the method. For a missing record, raise a domain exception defined in the same
   module.
4. **Route.** Add a thin handler. Translate the domain exception, and document the status code:

   ```python
   @router.get("/{item_id}", summary="Get an item", responses={404: {"description": "Not found"}})
   def get_item(item_id: int, service: ItemsServiceDep) -> Item:
       """Return one application."""
       try:
           return service.get_item(item_id)
       except ItemNotFoundError as error:
           raise HTTPException(status_code=404, detail="Item not found") from error
   ```

5. **Tests.** Cover the success, each error status, and invalid input (422) over HTTP. Cover the
   service method without HTTP.
6. **Contract.** Run `make contracts` from the root. Export any new type from
   `packages/api-contracts/src/index.ts`.

Frontend, in `apps/frontend/`, only if the task needs it:

7. **Path.** `apiGet` accepts the literal paths of the contract. For a path with parameters, extend it
   to accept the template and its values, so that a misspelled path still fails to compile.
8. **Service, key, hook, component.** Add each layer in that order. A method other than `GET` also
   needs a client function and an entry in `allow_methods` in `app/main.py`.

## Repository conventions

The backend's `CLAUDE.md` applies to steps 1–6 and the frontend's to steps 7–8. Finish and test the
backend first, because the frontend's types are generated from it.

## Validation

```bash
make test-backend
npm run lint:backend
npm run contracts:check
make test-frontend
npm run lint:frontend
```

For a quick manual check, run `make backend` and open <http://localhost:8000/docs>.

## Expected output

- the endpoint with tests for every documented status code
- a regenerated contract, committed with the change
- if requested, the UI that uses it, with loading and error states
- a summary that states whether existing clients are affected

## Example

```text
/add-api-endpoint GET /api/v1/items/{item_id} returns one item, or 404 if it does not exist
```
