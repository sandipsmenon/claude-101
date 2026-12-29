# Design

## Context

See `proposal.md` for the motivation and the delta in `specs/host-inventory/spec.md` for the required behaviour. The
`hosts` slice exists. `HostsService.list_hosts()` already derives the status, resolves the project names, and filters by
environment. No service in this repository raises a domain exception yet, but `apps/backend/CLAUDE.md` defines how.

## Goals / Non-Goals

**Goals:**

- Use the existing rules for status and project names, so that both endpoints always agree.

**Non-Goals:**

- A general lookup of single hosts.

## Decisions

### Build the impact from the result of `list_hosts()`

`get_host_impact(host_id)` calls `list_hosts()` and works with the finished `Host` objects. The status rule therefore
stays in one place, and `host` equals the list entry by construction.

_Alternative_: work with the stored records. It avoids deriving hosts that are not needed, but would repeat the rule for
"offline".

### A subresource, not extra fields in the list

`/hosts/{host_id}/impact` answers a question about one host. Adding the values to every host in the list would make that
response larger for clients that do not need them.

### Nest the complete host

`HostImpact.host` reuses the `Host` schema. A client can show the status next to the impact without a second request.

### Translate `HostNotFoundError` in the handler

The service raises it, and the handler turns it into a 404. FastAPI validates `host_id` as an integer and documents the
422 response. Zero and negative numbers are valid integers that no host has, so they give a 404.

### Extend the stub data

`web-prod-2` runs the frontend in production. The alternative, moving a project to another host, would change hosts that
clients may already know.

## Risks / Trade-offs

- [Clients may read `stays_available` as a promise of enough capacity] → The proposal excludes capacity, and the
  description of the field says what it means.
- [The contract now has a path with a parameter, and the frontend's `apiGet` accepts it as a literal string] → Nothing
  in the frontend calls it. The screen that needs it must extend `apiGet`, as the `add-api-endpoint` skill describes.
