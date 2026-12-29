# Tasks

Scenario names in quotes refer to the delta in `specs/host-inventory/spec.md`. The `add-api-endpoint` skill fits groups 1
to 3: follow its order and conventions.

## 1. Impact rules

- [ ] 1.1 Add `web-prod-2` to the stub data, and verify that the HTTP tests of `GET /api/v1/hosts` pass with it added to
      the expected responses and nothing else changed
- [ ] 1.2 Add the response models and `HostsService.get_host_impact`. Verify the remaining hosts with unit tests in
      `app/tests/test_hosts_service.py`: "Another host runs the project", "Strained replacement", "Offline
      replacement", "Host in another environment", and "Several remaining hosts"
- [ ] 1.3 Verify the availability with unit tests: "Every project is covered", "One project is not covered", "Host
      without projects", and "Host is already offline"
- [ ] 1.4 Raise `HostNotFoundError` for an unknown host, and verify it with a unit test

## 2. Endpoint

- [ ] 2.1 Add the handler. Verify over HTTP in `tests/test_hosts.py`: "Known host" (the exact response, and `host`
      compared with the list), "Unknown host", and "Invalid identifier"
- [ ] 2.2 Add the endpoint to the API table in `README.md`, and verify that `make validate` passes

## 3. Contract

- [ ] 3.1 Run `make contracts` and export the new type names from `packages/api-contracts/src/index.ts`. Verify that the
      generated diff only adds to the contract, and that `make test-backend` and `make lint` pass

## 4. Final check

- [ ] 4.1 Start the backend and call the endpoint for a covered host, an uncovered host, and an unknown host. Verify
      that the responses match the specification
- [ ] 4.2 Run `make format` and then `make check`, and verify that both succeed

## Workflow follow-up

- After the pull request is merged, archive this change on a new branch. That adds the requirements to
  `openspec/specs/host-inventory/`.
