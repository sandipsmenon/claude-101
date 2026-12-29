# Proposal

## Why

The API can say which projects exist, but not where they run or whether those machines are in trouble. Someone
who asks "which host needs attention, and which projects does that affect?" has no way to find out.

## What Changes

- A new endpoint, `GET /api/v1/hosts`, lists the hosts that run the projects.
- Each host has a hostname, an environment, a status, its current CPU and memory usage, and the projects on it.
- The status follows a published rule based on usage, so that every client agrees on which hosts are strained.
- Hosts that need attention come first.
- A summary counts the hosts by status.
- Two optional filters, `environment` and `status`, narrow the list.

### Assumptions to confirm in review

- "Host" means a machine that runs one or more of the projects that `GET /api/v1/items` lists.
- A host is strained when CPU or memory usage is **80% or more**.
- The summary and `total` describe the hosts that are returned, after filtering, not the whole inventory.
- The hosts are invented stub data, like the rest of this API. Nothing is measured.

### Out of scope

- Any user interface. A screen for hosts will be a separate change.
- An endpoint for a single host, and creating, changing, or deleting hosts.
- Real monitoring, usage history, and alerts.
- Changing `GET /api/v1/dashboard`. Its status values stay independent of the hosts.
- Search, pagination, and a sort order chosen by the client.

## Capabilities

### New Capabilities

- `host-inventory`: how API clients see the hosts that run the projects, how healthy they are, and which projects
  they carry.

### Modified Capabilities

None.

## Impact

- **`apps/backend`**: a new `hosts` resource with its tests. Existing endpoints do not change.
- **`packages/api-contracts`**: the API contract changes, compatibly. It gains one path and its types, and is
  regenerated with `make contracts`.
- **`apps/frontend`**: no change.
- **Docs**: the API table in `README.md`.
- **Dependencies**: none added.
- **Other planned changes**: `filter-projects-by-status` also regenerates the contract. Whichever is merged second
  must run `make contracts` again.
