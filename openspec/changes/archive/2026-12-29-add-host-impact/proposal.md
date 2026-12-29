# Proposal

## Why

The hosts list shows which host is in trouble, but not what depends on it. Before somebody restarts a host, or when one
fails, they must compare all hosts by hand to learn whether a project stops completely or continues elsewhere.

## What Changes

- A new endpoint, `GET /api/v1/hosts/{host_id}/impact`, describes the situation without one host.
- For each project on that host, it names the remaining hosts that can serve the project, and says whether the project
  stays available.
- One overall value says whether every project stays available.
- An unknown host gives a 404 response.
- The stub data gains a second production host for the frontend, `web-prod-2`. Without it, no project would have a
  second host, and the endpoint could never show that a project stays available.

### Assumptions to confirm in review

- Only hosts in the **same environment** can replace each other. A staging host never covers production.
- A **strained** host still counts as a replacement, because it is running. An offline host does not.
- The endpoint reports only. It does not stop or change a host.

### Out of scope

- Any user interface.
- Predicting whether the remaining hosts have enough capacity for the extra load.
- The impact of losing several hosts at once.
- An endpoint that returns a single host without its impact.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `host-inventory`: adds requirements for the impact of losing a host. The existing requirements do not change.

## Impact

- **`apps/backend`**: the hosts schema, service, route, and stub data, with their tests.
- **`packages/api-contracts`**: the API contract changes, compatibly. It gains one path and its types, and is
  regenerated with `make contracts`.
- **`apps/frontend`**: no change.
- **Docs**: the API table in `README.md`.
- **Compatibility**: `GET /api/v1/hosts` keeps its behaviour, but its stub data contains five hosts instead of four.
- **Dependencies**: none added.
