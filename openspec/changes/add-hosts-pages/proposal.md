# Proposal

## Why

The API knows which hosts need attention and what depends on each of them, but only people who call it directly can see
this. Someone who uses the dashboard still cannot answer "can I restart this host?"

## What Changes

- A new page, **Hosts**, lists the hosts with their status, usage, and projects. The sidebar links to it.
- Each hostname leads to a page for that host. It shows which projects stay available without the host, and which other
  hosts run them.
- An address for a host that does not exist explains this and leads back to the list.

### Assumptions to confirm in review

- The impact has its own page and address, `/hosts/<id>`, so that a link to it can be shared. It is not a pop-up or a
  second section below the table.
- The list has no filter controls yet. With five hosts, and the urgent ones first, they would add little.

### Out of scope

- Controls for the `environment` and `status` filters of the API.
- Refreshing automatically.
- Hosts on the overview page and in the API explorer.
- Stopping, restarting, or changing a host.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `host-inventory`: adds requirements for the two pages. The requirements for the API do not change.

## Impact

- **`apps/frontend`**: two pages, the components, hooks, and service functions behind them, the sidebar, and support for
  paths with parameters in the API client.
- **`apps/backend`** and **`packages/api-contracts`**: no change. The API contract stays the same.
- **Docs**: the list of layers in `docs/architecture/overview.md` stays correct, so no document changes.
- **Dependencies**: none added.
- **Other planned changes**: `filter-projects-by-status` also plans to extend the API client, for query parameters.
  Whichever is built second must fit in with the first.
