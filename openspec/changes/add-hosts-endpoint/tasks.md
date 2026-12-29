# Tasks

Scenario names in quotes refer to `specs/host-inventory/spec.md`. The `create-python-api` skill fits groups 1 and 2:
follow its order and conventions.

## 1. Host data and rules

- [x] 1.1 Add `app/schemas/hosts.py` with the enums and response models, and verify with a test in
      `app/tests/test_schemas.py` that usage below 0 or above 100 is rejected
- [x] 1.2 Add `HostsService` with its stub data, covering all environments and statuses and a host without projects.
      Verify in a new `app/tests/test_hosts_service.py`: "Both values below the limit", "One value at the limit"
      (CPU and memory), "Unreachable", "Reachable host", and "Unreachable host"
- [x] 1.3 Order the hosts and resolve their projects. Verify with unit tests for "Mixed statuses", "Same status",
      "Host without projects", and a record with an unknown project
- [x] 1.4 Filter and summarize. Verify with unit tests for "Unfiltered summary", "Filtered summary", "Combine filters",
      and "No hosts exist"

## 2. Endpoint

- [x] 2.1 Provide the service in `dependencies.py`, add the router, and register it. Verify over HTTP in a new
      `tests/test_hosts.py`: "No parameters" (the exact response), "Repeated calls", and "Host with projects"
      (compared with `GET /api/v1/items`)
- [x] 2.2 Verify the filters over HTTP: "Filter by environment", "Filter by status", "Combine filters", "Nothing
      matches", and "Unsupported value" (parametrized over both parameters)
- [x] 2.3 Add the endpoint to the API table in `README.md`, and verify that `make validate` passes

## 3. Contract

- [x] 3.1 Run `make contracts` and export the new type names from `packages/api-contracts/src/index.ts`. Verify that the
      generated diff only adds to the contract, and that `make test-backend` and `make lint` pass

## 4. Final check

- [x] 4.1 Start the backend and call the endpoint with and without filters. Verify that the responses match the
      specification
- [x] 4.2 Run `make format` and then `make check`, and verify that both succeed

## Workflow follow-up

- After the pull request is merged, archive this change on a new branch. That moves the requirements to
  `openspec/specs/host-inventory/`.
