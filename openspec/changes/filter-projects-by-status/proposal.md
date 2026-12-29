# Proposal

## Why

The projects table always lists every project, so finding only the active or inactive ones means reading
each row. API clients have the same problem: they must fetch everything and filter it themselves.

## What Changes

- `GET /api/v1/items` accepts an optional `status` query parameter: `active` or `inactive`. The backend
  does the filtering, and `total` counts the returned items.
- A call without `status` returns exactly what it returns today.
- An unsupported `status` value is rejected with a 422 response.
- The projects table gets a "Status" control with the choices All, Active, and Inactive. It starts at All.
- When no project matches the chosen status, the table area says so.

### Assumptions to confirm in review

- The table appears on both the Projects page and the overview page. The control appears with it in both
  places, and each page filters independently.
- The project count in the overview summary keeps counting every project, whatever the filter.
- `all` is a choice in the interface only. API clients leave the parameter out instead.

### Out of scope

- Filters other than status, search, and sorting.
- Remembering the filter: it is not stored or put in the URL, and it returns to All when the page is
  opened again.
- Changing the stub data. Both current projects are active, so choosing Inactive in the running
  application shows the empty message.

## Capabilities

### New Capabilities

- `project-listing`: how users and API clients list the projects in the monorepo and narrow the list by
  status.

### Modified Capabilities

None. There are no specs yet.

## Impact

- **`apps/backend`**: the items route and service, with their tests.
- **`packages/api-contracts`**: the API contract changes, compatibly. It gains an optional parameter and a
  documented 422 response, and is regenerated with `make contracts`.
- **`apps/frontend`**: the projects panel and the hook, query key, service, and API client behind it, with
  their tests.
- **Docs**: the API table in `README.md` and the request walkthrough in `docs/architecture/overview.md`.
- **Compatibility**: the only calls that behave differently are those that already send a `status`
  parameter, which is ignored today. The frontend sends none.
- **Dependencies**: none added.
