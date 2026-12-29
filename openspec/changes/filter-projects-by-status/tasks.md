# Tasks

Scenario names in quotes refer to `specs/project-listing/spec.md`. The `add-api-endpoint` skill fits groups
1 to 3: follow its order and conventions, although this extends an endpoint instead of adding one.

## 1. Backend

- [ ] 1.1 Let `ItemsService` receive its items through `__init__`, defaulting to the stub data, and verify
      that the existing backend tests pass unchanged
- [ ] 1.2 Add an optional `status` argument to `ItemsService.list_items`, and verify with unit tests in
      `app/tests/test_services.py` that mixed data is filtered for each status, that order is kept, that
      `total` matches the result, and that no argument returns everything
- [ ] 1.3 Add the optional `status` query parameter to `GET /api/v1/items`, update the handler's docstring,
      and verify over HTTP in `tests/test_items.py`, with mixed data through `app.dependency_overrides`:
      "No status parameter" and "Filter by a status" (parametrized). Keep the existing exact-response test
      unchanged as proof of compatibility
- [ ] 1.4 Add HTTP tests for "No project has the status" and "Unsupported value" (parametrized over
      `archived`, `all`, `ACTIVE`, and an empty value, checking that the error names `status`), and verify
      that `make test-backend` passes except for the stale contract check, which 2.1 fixes

## 2. Contract

- [ ] 2.1 Run `make contracts`, and verify that the diff of `packages/api-contracts` only adds the optional
      parameter, the 422 response, its error schemas, and the updated description, and that
      `make test-backend` and `npm run contracts:check` pass

## 3. Frontend data layer

- [ ] 3.1 Add the optional `query` argument to `apiGet`, and verify in `apiClient.test.ts` that it is encoded
      into the URL and that a call without it requests the bare path
- [ ] 3.2 Re-export `ItemStatus` from `types/api.ts` and add the optional status to `getItems`,
      `queryKeys.items`, and `useItems`. Verify in `dashboardService.test.ts` that a status is sent as
      `?status=…` and that no query string is sent without one
- [ ] 3.3 Pass the request URL to the `mockApi` responders and make the default items responder honour
      `status`, and verify that the existing frontend tests pass unchanged

## 4. Frontend interface

- [ ] 4.1 Add the labelled "Status" select to `ItemsPanel` through the `actions` slot of `Panel`. Verify in a
      new `src/tests/components/ItemsPanel.test.tsx`: "Initial choice", "Choose a status" (`it.each`),
      "Return to all projects", and "Keyboard use"
- [ ] 4.2 Make the empty message depend on the choice, and verify with tests for "No project matches" and
      "No projects exist"
- [ ] 4.3 Verify the request states with tests for "Filtered list is loading", "Choice changes before the
      response arrives" (the earlier response resolves last), and "Filtered list fails to load" (including
      that trying again requests the current choice)
- [ ] 4.4 Add a test for "Filter is not remembered" to `App.test.tsx`, using the sidebar, and one for "Summary
      while the table is filtered" to `OverviewPage.test.tsx`. Verify that `make test-frontend` passes
- [ ] 4.5 Run `make dev` and check the Projects and overview pages at 390 px and 1280 px wide. Verify that the
      panel header does not overflow, focus is visible, and Inactive shows "No inactive projects."

## 5. Documentation

- [ ] 5.1 With the `documentation` skill, add the `status` parameter to the API table in `README.md` and to
      the request walkthrough in `docs/architecture/overview.md`, and verify that `make validate` passes

## 6. Final check

- [ ] 6.1 Run `make format` and then `make check`, and verify that both succeed
