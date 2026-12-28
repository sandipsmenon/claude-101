# Backend: FastAPI service

Applies to `apps/backend/`. Code-level conventions are in `.claude/rules/backend.md`.

## Layers

```text
app/main.py              Application factory: middleware and routers.
app/api/router.py        Registers every resource router under /api/v1.
app/api/routes/          HTTP only: path, status code, dependencies.
app/api/dependencies.py  The only place that constructs services.
app/services/            Business logic. Knows nothing about HTTP.
app/schemas/             Pydantic models. Together they are the public contract.
app/core/                Settings and logging.
scripts/                 Developer tools, such as the contract export.
```

Routes call services, and services return schemas. A service never imports from `app.api`.

## Routes

- One file per resource, exposing `router = APIRouter(prefix="/<resource>", tags=["<resource>"])`.
- A handler asks for its service, calls it, and returns the result. A condition or a loop in a handler
  belongs in the service.
- Declare the return type; FastAPI uses it as the response model. Set `summary` and, when it is not
  200, `status_code`.
- The handler name becomes the OpenAPI operation ID, so it must be unique across the API.

## Schemas

- Name responses `<Thing>Response` and constrain fields with `Field`.
- Use `StrEnum` for closed sets of values and snake_case for JSON names.
- Changing a schema changes the frontend's types. Run `make contracts` and commit the result.

## Dependency injection

- Provide each service in `dependencies.py` with a `get_<thing>_service` function and a
  `<Thing>ServiceDep` alias.
- Services receive collaborators through `__init__`. They never read settings or globals themselves.

## Errors

- Services raise a domain exception defined next to the service, for example `ItemNotFoundError`.
- Handlers translate it: `raise HTTPException(status_code=404, detail="Item not found") from error`.
- Let unexpected exceptions become a 500. Never put internal details in `detail`.

## Logging

- `logger = logging.getLogger(__name__)` with lazy arguments: `logger.info("Loaded %s", name)`.
- Never log secrets or whole request bodies. Ruff rejects `print`.

## Versioning

- Every route is under `/api/v1`. Adding an endpoint or a response field is compatible.
- Removing or renaming a field, or changing its type, needs a `/api/v2` route.

## Tests

- `app/tests/` holds unit tests for services, schemas, and settings, without HTTP.
- `tests/` holds HTTP tests that use the `client` fixture, one file per resource.
- Replace a collaborator with `app.dependency_overrides`, not by patching modules.
- Build settings with `Settings(_env_file=None, ...)`, so that a local `.env` cannot affect a test.

## Commands

`make backend` and `make test-backend` from the root. From `apps/backend`, run one test with
`.venv/bin/python -m pytest tests/test_items.py -k deterministic`.
