# Design

## Context

See `proposal.md` for the motivation and the delta in `specs/host-inventory/spec.md` for the required behaviour. These
facts about the current code shape the approach:

- `Panel`, `QueryState`, `DataTable`, `StatusBadge`, and `PageHeading` cover the layout and every query state.
- `apiGet` accepts the literal paths of the contract and sends them unchanged, so `{host_id}` would reach the server.
- `StatusBadge` shows an unknown status in the neutral tone. `strained` and `offline` are unknown to it.
- `mockApi` in the tests finds a responder by the exact path.
- `ApiError` has the HTTP status, so a page can recognize an unknown host.

## Goals / Non-Goals

**Goals:**

- A misspelled path still fails to compile.

**Non-Goals:**

- A design for tables with many hosts.

## Decisions

### One route for each host

`/hosts/:hostId` renders `HostImpactPage`. The hostname in the table is a `Link`, so the keyboard, "open in new tab", and
the back button work without extra code.

_Alternative_: a second panel below the table. It needs its own focus handling, may appear outside the visible area on a
phone, and cannot be shared.

### Fill in path parameters in `apiGet`

`apiGet(path, signal, params)` replaces each `{name}` in the path with the encoded value, and throws if a value is
missing. The path stays a checked literal of the contract.

_Alternative_: derive the names of the parameters from the path with template literal types. It would find a missing value
when compiling, but needs complex types for one endpoint.

### A separate `hostsService.ts`

`dashboardService.ts` covers the first three resources. Hosts have two functions of their own, and the file name says
where to look.

### The page recognizes an unknown host, and `QueryState` handles the rest

`HostImpactPage` checks for an `ApiError` with status 404 or 422 before it renders `QueryState`. The API answers 422 for
an ID that is not a number, which means the same to a user. `QueryState` stays unaware of status codes.

### Split presentation from data

`HostsPanel` connects the hook to the table, like `ItemsPanel`. `HostImpactPage` calls its hook itself, because the
heading and the not-found state need the result, and passes the data to a presentational `HostImpactDetails`.

### Extend the existing badge

`strained`, `offline`, and `unavailable` get the `bad` tone, and `available` gets `ok`. Text always accompanies the color.

## Risks / Trade-offs

- [The app repeats a failed request once, so "Host not found" appears about a second late] → Accepted. Changing the rule
  for repeated requests would affect every page.
- [The table is wider than a phone] → `DataTable` already scrolls horizontally inside its panel. Hostname and status
  come first, so that the most important columns are visible.
