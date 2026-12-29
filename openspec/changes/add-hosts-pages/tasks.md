# Tasks

Scenario names in quotes refer to the delta in `specs/host-inventory/spec.md`. The `create-react-component` skill fits
the components in groups 2 and 3.

## 1. Data layer

- [x] 1.1 Let `apiGet` fill in path parameters. Verify in `apiClient.test.ts` that a value is inserted and encoded, that a
      missing value is an error, and that the existing tests pass unchanged
- [x] 1.2 Let `mockApi` match paths with parameters, and add fixtures for hosts and an impact. Verify that the existing
      frontend tests pass unchanged
- [x] 1.3 Re-export the host types, and add `hostsService.ts`, the query keys, `useHosts`, and `useHostImpact`. Verify in
      `hostsService.test.ts` that both functions return the body, and that the ID reaches the address

## 2. Hosts page

- [x] 2.1 Add the new statuses to `StatusBadge`, and verify their tones in `StatusBadge.test.tsx`
- [x] 2.2 Add `HostsPanel`. Verify in `HostsPanel.test.tsx`: the order and content of the rows, "Summary", "Unreachable
      host", "Host without projects", "No hosts", "Loading", and "Failure and retry"
- [x] 2.3 Add `HostsPage`, its route, and the link in the sidebar. Verify "Open the page" in `App.test.tsx`

## 3. Host page

- [x] 3.1 Add `HostImpactDetails`. Verify in `HostImpactDetails.test.tsx`: "Every project stays available", "A project
      becomes unavailable", "Host page without projects", and "Limits of the answer"
- [x] 3.2 Add `HostImpactPage` and its route. Verify in `HostImpactPage.test.tsx`: "Unknown or invalid host" (404 and
      422), "Loading", and "Failure and retry". Verify "Open a host from the list" (with the keyboard) and "Return to the
      list" in `App.test.tsx`

## 4. Final check

- [x] 4.1 Mention users of the dashboard in the Purpose of `openspec/specs/host-inventory/spec.md`, which archiving does
      not update. Verify that `make validate` passes
- [x] 4.2 Run both applications and check the two pages in a browser at 390 px and 1280 px wide. Verify that the page does
      not overflow, focus is visible, and the content matches the API
- [x] 4.3 Run `make format` and then `make check`, and verify that both succeed

## Workflow follow-up

- After the pull request is merged, archive this change on a new branch.
